<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

final class UniversityImport
{
    public function run(?string $path = null): array
    {
        $source = $path ?? base_path('../shared/export.json');
        if (! is_file($source)) {
            throw new \InvalidArgumentException('WordPress export not found. Existing records unchanged.');
        }
        $data = json_decode(file_get_contents($source), true, flags: JSON_THROW_ON_ERROR);

        Validator::make($data, [
            'pages' => ['required', 'array'],
            'pages.*.slug' => ['required', 'distinct', 'regex:/^[a-z0-9-]+$/'],
            'pages.*.title' => ['required', 'string'],
            'applications' => ['present', 'array'],
            'applications.*.reference' => ['required', 'distinct', 'regex:/^[a-zA-Z0-9-]+$/'],
            'applications.*.status' => ['required', Rule::in(['submitted', 'review', 'accepted', 'declined'])],
            'applications.*.name' => ['required', 'string'],
            'applications.*.programme' => ['required', 'string'],
            'applications.*.document' => ['required', 'string'],
            'staff' => ['present', 'array'],
            'staff.*.name' => ['required', 'distinct', 'string'],
            'staff.*.role' => ['required', 'string'],
        ])->validate();
        if (! in_array('home', array_column($data['pages'], 'slug'), true)) {
            throw new \InvalidArgumentException('Homepage is missing.');
        }
        if (! $data['applications'] || ! $data['staff']) {
            throw new \InvalidArgumentException('Export is missing admissions or staff.');
        }

        return DB::transaction(function () use ($data) {
            $report = ['source' => 'WordPress', 'verified' => true, 'importedAt' => now()->toISOString()];
            foreach (['pages' => 'slug', 'applications' => 'reference', 'staff' => 'name'] as $type => $field) {
                $records = collect($data[$type])->keyBy($field);
                DB::table('university_records')->where('type', $type)->delete();
                foreach ($records as $key => $record) {
                    DB::table('university_records')->insert(['type' => $type, 'identifier' => $key, 'content' => json_encode($record, JSON_THROW_ON_ERROR)]);
                }
                $stored = self::rows($type);
                if ($stored->sortKeys()->all() !== $records->sortKeys()->all()) {
                    throw new \RuntimeException('Verification failed for '.$type);
                }
                $report[$type] = $stored->count();
            }
            $report['paths'] = self::rows('pages')->keys()->map(fn ($slug) => $slug === 'home' ? '/' : '/'.$slug)->all();
            $report['references'] = self::rows('applications')->keys()->all();
            $report['roles'] = self::rows('staff')->pluck('role')->values()->all();
            DB::table('university_records')->updateOrInsert(['type' => 'report', 'identifier' => 'current'], ['content' => json_encode($report, JSON_THROW_ON_ERROR)]);

            return $report;
        });
    }

    public static function rows(string $type)
    {
        return DB::table('university_records')->where('type', $type)->orderBy('identifier')
            ->pluck('content', 'identifier')->map(fn ($data) => json_decode($data, true, flags: JSON_THROW_ON_ERROR));
    }
}

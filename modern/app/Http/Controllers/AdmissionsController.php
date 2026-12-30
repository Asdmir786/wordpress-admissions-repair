<?php

namespace App\Http\Controllers;

use App\Services\Transcript;
use App\Services\UniversityImport;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AdmissionsController extends Controller
{
    private const STATUSES = ['submitted', 'review', 'accepted', 'declined'];

    private function workspace(): string
    {
        return hash('sha256', session()->getId());
    }

    private function drafts()
    {
        return DB::table('drafts')->where('workspace', $this->workspace());
    }

    private function submissions()
    {
        return DB::table('admissions')->where('workspace', $this->workspace());
    }

    private function ensureDraft(): object
    {
        DB::table('drafts')->insertOrIgnore(['workspace' => $this->workspace(), 'created_at' => now()]);

        return $this->drafts()->firstOrFail();
    }

    public function draft(): array
    {
        $draft = $this->ensureDraft();

        return [
            'name' => $draft->name, 'programme' => $draft->programme,
            'document' => 'Transcript.pdf', 'chunks' => (int) $draft->chunks,
            'total' => Transcript::CHUNKS, 'reference' => $draft->reference,
            'status' => $draft->reference ? $this->submissions()->where('reference', $draft->reference)->value('status') : 'draft',
            'updatedAt' => $draft->updated_at ? Carbon::parse($draft->updated_at)->toISOString() : null,
        ];
    }

    public function save(Request $request): array
    {
        $fields = $request->validate([
            'name' => ['sometimes', 'nullable', Rule::in(['Zoya Ahmed', 'Muneeb Shah', 'Sara Fatima'])],
            'programme' => ['sometimes', 'nullable', Rule::in(['BS Computer Science', 'BBA', 'BS Psychology', 'BS Economics', 'BS English', 'BS Physics', 'BS Environmental Science', 'BS Mathematics'])],
        ]);
        abort_if($this->ensureDraft()->reference, 409, 'Start a new application to make changes.');
        $this->drafts()->update(array_map(fn ($field) => $field ?? '', $fields) + ['updated_at' => now()]);

        return $this->draft();
    }

    public function transcript(): array
    {
        return ['parts' => array_map('base64_encode', Transcript::parts())];
    }

    public function chunk(Request $request): array
    {
        $data = $request->validate(['index' => 'required|integer|min:0|max:3', 'interrupt' => 'sometimes|boolean', 'part' => 'required|string|max:1024']);
        $draft = $this->ensureDraft();
        abort_if($draft->reference, 409, 'Already submitted.');
        $index = (int) $data['index'];
        $bytes = base64_decode($data['part'], true);
        abort_unless(Transcript::parts()[$index] === $bytes, 422, 'Only the supplied sample transcript is accepted.');
        if ($index < $draft->chunks) {
            return $this->draft();
        }
        abort_if($index > $draft->chunks, 409, 'Resume from the last saved part.');
        abort_if($request->boolean('interrupt'), 503, 'Connection interrupted. Your progress is saved.');
        $ok = Storage::disk('local')->put('drafts/'.$this->workspace().'/'.$index, $bytes);
        abort_unless($ok, 503, 'Unable to save the document part. Retry this step.');
        $this->drafts()->update(['chunks' => $index + 1, 'updated_at' => now()]);

        return $this->draft();
    }

    public function submit(): array
    {
        $draft = $this->ensureDraft();
        if ($draft->reference) {
            return $this->draft();
        }
        abort_unless($draft->name && $draft->programme && $draft->chunks === Transcript::CHUNKS, 422, 'Complete all fields and attach the transcript.');
        $disk = Storage::disk('local');
        $bytes = '';
        for ($i = 0; $i < Transcript::CHUNKS; $i++) {
            $bytes .= $disk->get('drafts/'.$this->workspace().'/'.$i);
        }
        abort_unless($bytes === Transcript::bytes(), 422, 'The transcript could not be verified. Restart the application.');
        $reference = 'FMCU-'.strtoupper(Str::random(9));
        abort_unless($disk->put('receipts/'.$this->workspace().'/'.$reference.'.pdf', $bytes), 503, 'Please submit again.');
        DB::transaction(function () use ($draft, $reference) {
            $this->drafts()->update(['reference' => $reference, 'updated_at' => now()]);
            DB::table('admissions')->insert([
                'workspace' => $this->workspace(), 'name' => $draft->name, 'programme' => $draft->programme,
                'document' => 'Transcript.pdf', 'reference' => $reference, 'status' => 'submitted',
                'created_at' => now(), 'updated_at' => now(),
            ]);
        });

        return $this->draft();
    }

    public function reset(): array
    {
        $this->drafts()->delete();
        Storage::disk('local')->deleteDirectory('drafts/'.$this->workspace());

        return $this->draft();
    }

    public function applications(): array
    {
        $existing = UniversityImport::rows('applications');
        $overrides = $this->submissions()->orderByDesc('id')->get()->keyBy('reference');
        $all = $overrides->union($existing)->map(function ($record) {
            $row = (array) $record;
            $date = $row['updated_at'] ?? $row['updatedAt'] ?? $row['date'] ?? null;

            return array_intersect_key($row, array_flip(['reference', 'name', 'programme', 'document', 'status']))
                + ['notes' => '', 'updatedAt' => $date ? Carbon::parse($date)->toISOString() : null];
        });

        return ['applications' => $all->values()->all()];
    }

    public function review(Request $request, string $reference): array
    {
        $status = $request->validate(['status' => ['required', Rule::in(self::STATUSES)]])['status'];
        $entry = collect($this->applications()['applications'])->firstWhere('reference', $reference);
        abort_unless($entry, 404);
        DB::table('admissions')->updateOrInsert(['workspace' => $this->workspace(), 'reference' => $reference], [
            'name' => $entry['name'], 'programme' => $entry['programme'], 'document' => $entry['document'], 'status' => $status, 'updated_at' => now(),
        ]);

        return $this->applications();
    }

    public function document(string $reference)
    {
        $source = UniversityImport::rows('applications')->has($reference);
        abort_unless($source || $this->submissions()->where('reference', $reference)->exists(), 404);
        $bytes = $source ? Transcript::bytes() : Storage::disk('local')->get('receipts/'.$this->workspace().'/'.$reference.'.pdf');
        abort_unless($bytes, 404);

        return response($bytes, 200, ['Content-Type' => 'application/pdf', 'Content-Disposition' => 'inline; filename="Transcript.pdf"', 'Cache-Control' => 'no-store']);
    }
}

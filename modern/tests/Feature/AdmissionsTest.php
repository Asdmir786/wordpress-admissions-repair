<?php

namespace Tests\Feature;

use App\Services\Transcript;
use App\Services\UniversityImport;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdmissionsTest extends TestCase
{
    use RefreshDatabase;

    public function test_import_preserves_every_record_and_is_repeatable(): void
    {
        $import = new UniversityImport;
        $report = $import->run();
        $this->assertTrue($report['verified']);
        $this->assertSame($report['references'], $import->run()['references']);
        $this->assertDatabaseCount('university_records', $report['pages'] + $report['applications'] + $report['staff'] + 1);
    }

    public function test_resume_after_failure_creates_one_matching_receipt(): void
    {
        Storage::fake('local');
        $this->withCredentials()->withCookie(config('session.cookie'), str_repeat('a', 40));
        $this->postJson('/api/draft', ['name' => 'Zoya Ahmed', 'programme' => 'BBA'])->assertOk();
        $parts = $this->getJson('/api/draft/transcript')->assertJsonCount(4, 'parts')->json('parts');
        $this->postJson('/api/draft/chunk', ['index' => 0])->assertUnprocessable();
        $this->postJson('/api/draft/chunk', ['index' => 0, 'part' => $parts[2]])->assertUnprocessable();
        $this->postJson('/api/draft/chunk', ['index' => 1, 'part' => $parts[1]])->assertStatus(409);
        $this->postJson('/api/draft/chunk', ['index' => 0, 'part' => $parts[0]])->assertJsonPath('chunks', 1);
        $this->postJson('/api/draft/chunk', ['index' => 1, 'part' => $parts[1], 'interrupt' => true])->assertStatus(503);
        $this->getJson('/api/draft')->assertJsonPath('chunks', 1);
        $this->postJson('/api/draft/submit')->assertStatus(422);
        foreach ([1, 1, 2, 3] as $n) {
            $this->postJson('/api/draft/chunk', ['index' => $n, 'part' => $parts[$n]])->assertOk();
        }
        $ref = $this->postJson('/api/draft/submit')->assertOk()->json('reference');
        $this->postJson('/api/draft/submit')->assertJsonPath('reference', $ref);
        $this->assertDatabaseCount('admissions', 1);
        $this->get('/api/applications/'.$ref.'/document')->assertContent(Transcript::bytes());
        $this->postJson('/api/applications/'.$ref, ['status' => 'review'])->assertOk();
        $this->getJson('/api/draft')->assertJsonPath('status', 'review');
        $this->postJson('/api/draft/reset')->assertJsonPath('reference', null);
        $this->getJson('/api/applications')->assertJsonPath('applications.0.reference', $ref);
        $this->withCookie(config('session.cookie'), str_repeat('b', 40));
        $this->getJson('/api/applications')->assertJsonCount(0, 'applications');
        $this->get('/api/applications/'.$ref.'/document')->assertNotFound();
        $this->postJson('/api/applications/'.$ref, ['status' => 'declined'])->assertNotFound();
    }

    public function test_private_records_and_unrecognized_fields_are_rejected(): void
    {
        $this->postJson('/api/draft', ['name' => 'Unknown'])->assertUnprocessable();
        $this->get('/api/applications/FMCU-UNKNOWN/document')->assertNotFound();
        $this->postJson('/api/applications/FMCU-UNKNOWN', ['status' => 'accepted'])->assertNotFound();
    }
}

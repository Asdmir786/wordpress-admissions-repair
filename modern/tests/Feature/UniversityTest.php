<?php

namespace Tests\Feature;

use App\Services\UniversityImport;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UniversityTest extends TestCase
{
    use RefreshDatabase;

    public function test_all_imported_page_paths_retain_their_content(): void
    {
        $report = (new UniversityImport)->run();
        $this->withoutVite();
        foreach ($report['paths'] as $path) {
            $this->get($path, ['X-Inertia' => 'true', 'X-Inertia-Version' => file_exists(public_path('build/manifest.json')) ? hash_file('xxh128', public_path('build/manifest.json')) : ''])
                ->assertOk()
                ->assertJsonPath('component', 'University')
                ->assertJsonPath('props.slug', trim($path, '/') ?: 'home');
        }
        $this->get('/missing-university-page')->assertNotFound();
    }
}

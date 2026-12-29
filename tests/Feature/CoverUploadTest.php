<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CoverUploadTest extends TestCase
{
    use RefreshDatabase;

    public function test_cover_size_limit_and_file_cleanup(): void
    {
        Storage::fake('public');
        $this->actingAs(User::factory()->create(['role' => 'creator']), 'api');

        $base = '/api/creator-studio/media';
        $fixture = file_get_contents(base_path('postman/fixtures/cover.png'));
        $data = [
            'title' => 'Judul untuk pengujian cover',
            'type' => 'Anime',
            'genres' => ['Action'],
            'rating' => 8,
            'year' => 2024,
            'synopsis' => 'Pengujian penyimpanan file.',
        ];

        $this->postJson($base, $data + [
            'cover' => UploadedFile::fake()->createWithContent('besar.png', $fixture)->size(2049),
        ])->assertUnprocessable()->assertJsonValidationErrors('cover');
        $this->assertDatabaseCount('media', 0);
        $this->assertSame([], Storage::disk('public')->allFiles());

        $created = $this->postJson($base, $data + [
            'cover' => UploadedFile::fake()->createWithContent('cover.png', $fixture)->size(2048),
        ])->assertCreated();
        $url = $base . '/' . $created->json('data.id');
        $oldPath = $created->json('data.cover_path');
        Storage::disk('public')->assertExists($oldPath);

        $updated = $this->patchJson($url, [
            'cover' => UploadedFile::fake()->createWithContent('baru.png', $fixture),
        ])->assertOk();
        $path = $updated->json('data.cover_path');
        Storage::disk('public')->assertMissing($oldPath);
        Storage::disk('public')->assertExists($path);

        $this->deleteJson($url)->assertNoContent();
        Storage::disk('public')->assertMissing($path);
    }
}

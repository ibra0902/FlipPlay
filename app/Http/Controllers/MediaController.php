<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaRequest;
use App\Http\Requests\UpdateMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use App\Support\AuraGenres;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use RuntimeException;
use Throwable;

class MediaController extends Controller
{
    /** GET /api/media?search=naruto&type=Anime&aura=High%20Energy */
    public function index(Request $request): AnonymousResourceCollection
    {
        $filters = $request->validate([
            'search' => ['sometimes', 'string', 'max:255'],
            'type' => ['sometimes', Rule::in(['Anime', 'Manga', 'Drama'])],
            'aura' => ['sometimes', Rule::in(array_keys(AuraGenres::MAP))],
        ]);

        $query = Media::query()->with('users:id,name'); // eager loading (tanpa N+1)

        if (isset($filters['search']) && trim($filters['search']) !== '') {
            $query->where('title', 'like', '%' . trim($filters['search']) . '%');
        }

        if (isset($filters['type'])) {
            $query->where('type', $filters['type']);
        }

        if (isset($filters['aura'])) {
            $genres = AuraGenres::MAP[$filters['aura']];
            $query->where(function ($q) use ($genres) {
                foreach ($genres as $genre) {
                    $q->orWhereJsonContains('genres', $genre);
                }
            });
        }

        return MediaResource::collection($query->orderByDesc('id')->paginate(10));
    }

    /** GET /api/media/{media} */
    public function show(Media $media): MediaResource
    {
        return new MediaResource($media->load('users:id,name'));
    }

    public function store(StoreMediaRequest $request): JsonResponse
    {
        $attributes = $request->safe()->except('cover');
        $cover = $this->storeCover($request->file('cover'));
        try {
            $media = Media::create($attributes + ['cover_path' => $cover]);
        } catch (Throwable $exception) {
            $this->deleteCover($cover);
            throw $exception;
        }

        return (new MediaResource($media->load('users:id,name')))
            ->response()->setStatusCode(201);
    }

    public function update(UpdateMediaRequest $request, Media $media): MediaResource
    {
        $attributes = $request->safe()->except('cover');
        $cover = $this->storeCover($request->file('cover'));

        try {
            [$updated, $previousCover] = DB::transaction(function () use ($media, $attributes, $cover) {
                $current = Media::query()->lockForUpdate()->findOrFail($media->id);
                $previousCover = $current->cover_path;

                if ($cover !== null) {
                    $attributes['cover_path'] = $cover;
                }

                $current->update($attributes);

                return [$current, $previousCover];
            });
        } catch (Throwable $exception) {
            $this->deleteCover($cover);
            throw $exception;
        }

        if ($cover !== null) {
            $this->deleteCover($previousCover);
        }

        return new MediaResource($updated->refresh()->load('users:id,name'));
    }

    public function destroy(Media $media): Response
    {
        $cover = DB::transaction(function () use ($media) {
            $current = Media::query()->lockForUpdate()->findOrFail($media->id);
            $current->delete();

            return $current->cover_path;
        });

        $this->deleteCover($cover);

        return response()->noContent();
    }

    private function storeCover(?UploadedFile $file): ?string
    {
        if ($file === null) {
            return null;
        }

        $path = $file->store('covers', 'public');
        if ($path === false) {
            throw new RuntimeException('Cover gagal disimpan.');
        }

        return $path;
    }

    private function deleteCover(?string $path): void
    {
        if ($path !== null && ! Storage::disk('public')->delete($path)) {
            report(new RuntimeException('Cover lama gagal dihapus: ' . $path));
        }
    }
}

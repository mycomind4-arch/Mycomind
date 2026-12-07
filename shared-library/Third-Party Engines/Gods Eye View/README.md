# God's Eye View — reusable engine extractions

Source: https://github.com/bilawalsidhu/gods-eye-view  
Upstream author: Bilawal Sidhu  
Upstream revision: bc6132e1f65dddcd7f0cf10edb33cf0ee4b07ba6  
License: MIT — see LICENSE in this folder.

## Extracted packages

1. **Geospatial Core Engine** — vectors, WGS84 ellipsoid transforms, frames, geodesics, horizon/frustum tests, celestial and time math, quaternions, rhumb lines, polylines and bounding spheres.
2. **GeoJSON Geometry Engine** — line stitching, polygon/ring operations, simplification, corridor buffering, point-in-polygon, nearest-point and approximate distance/area helpers.
3. **Share Link Engine** — parse share routes and build app-root/share URLs. Path/URL handling only; it does not include the app's full binary view-state codec.
4. **Weather Effects Engine** — derive bounded weather effect profiles and altitude attenuation. Math only, not a weather feed or renderer.
5. **Rate Limit Engine** — dependency-free rolling-window limiter with injectable time and per-client/global limits.
6. **Screen Clustering Engine** — KDBush-backed screen-space clustering with zoom-stable cluster state and caller-supplied projection/occlusion callbacks.
7. **Scene Playback Engine** — renderer-agnostic shot queue execution, adapter phases, cancellation, scene cleanup and playback clock.
8. **Scene Document Engine** — bounded scene JSON parsing, validation, safe asset references, camera/data-pack/interaction validation and serialization.

## Validation status

All eight extracted packages have passing local Node.js tests: **68 tests total** (Geospatial Core 5, GeoJSON Geometry 2, Share Link 3, Weather Effects 6, Rate Limit 1, Screen Clustering 6, Scene Playback 38, Scene Document 7).

The geospatial package uses focused independent smoke tests rather than the full upstream Cesium-backed test suite. The playback package excludes the editor and recording UI. The document package validates and serializes scene documents, but does not itself capture camera movements or provide a scene editor.

## Integration notes

- Packages are private local library components, not published npm packages.
- Check each engine's package.json and source imports before integration.
- Rate limiting is in-memory and not distributed across server instances.
- Screen clustering requires already-projected points and caller-provided visibility/occlusion callbacks.
- Scene playback requires an adapter that honors cancellation during pending asynchronous work.
- Scene document validation does not load assets or execute imported actions.
- A generic standalone scene recorder/capture controller has not yet been isolated.
- Do not treat public-data feeds, map imagery, CCTV catalogs, or bundled datasets as freely redistributable merely because application code is MIT-licensed.
- Preserve attribution and the MIT license when reusing or modifying extracted code.

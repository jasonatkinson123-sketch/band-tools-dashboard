# Venezia atlas data

[OpenFreeMap](https://openfreemap.org/) · © [OpenMapTiles](https://openmaptiles.org/) · [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The derived databases in venice.js and blocks.js are available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Map data is a modern snapshot, not historical survey data.

OpenFreeMap planet version 20261122_124456_pt, zoom 14, columns 8751–8755, rows 5864–5866. Each JavaScript file holds a Base64 string containing gzip-compressed UTF-8 JSON. Coordinates are local map units from the top left of tile 8751,5864. A tile spans 4096 units. One unit is approximately 0.419 m here. To convert a longitude and latitude to local coordinates use the getPoint formula below.
```js
function getPoint(lon,lat){
 return [((lon+180)/360*16384-8751)*4096,((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*8192-5864)*4096];
}
```

The atlas contains land, building outlines, parks, bridge and pier outlines, named roads and canals, and selected places. Lines use alternating x,y. Polygons have an exterior ring followed by any holes. The graph uses nodes [x,y,component] and edges [startIndex,endIndex]. Edges have been intersected, split and snapped at close junctions. Named paths fill gaps. Tile data may omit or generalize lanes, bridges, private grounds and access restrictions. Routes are simulations for classroom exploration. Buildings in blocks.js use simplified footprints cut back for the traveling camera. Its floor triangles cover mapped land, bridges and piers. Wall decoration and heights are illustrative.

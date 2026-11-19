import { it } from "node:test";
import { gpxPathToOutput, gpxToOutput } from "./gpx";
import path from "node:path";
import { pathToFileURL } from "node:url";

const gpx = `<?xml version="1.0" encoding="UTF-8"?>
<gpx creator="StravaGPX" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd" version="1.1" xmlns="http://www.topografix.com/GPX/1/1">
 <metadata>
  <time>2021-01-07T22:12:29Z</time>
 </metadata>
 <trk>
  <name>Mt Holdsworth - Jumbo Circuit</name>
  <type>4</type>
  <trkseg>
   <trkpt lat="-40.9066820" lon="175.4794040">
    <ele>317.2</ele>
    <time>2021-01-07T22:12:29Z</time>
   </trkpt>
   <trkpt lat="-40.9066630" lon="175.4792130">
    <ele>316.8</ele>
    <time>2021-01-07T22:12:32Z</time>
   </trkpt>
   <trkpt lat="-40.9066630" lon="175.4792130">
    <ele>316.8</ele>
    <time>2021-01-07T22:12:34Z</time>
   </trkpt>
   <trkpt lat="-40.9066970" lon="175.4790720">
    <ele>316.5</ele>
    <time>2021-01-07T22:12:42Z</time>
   </trkpt>
   <trkpt lat="-40.9066820" lon="175.4790520">
    <ele>316.5</ele>
    <time>2021-01-07T22:12:44Z</time>
   </trkpt>
  </trkseg>
 </trk>
</gpx>
`;

it("processes a gpx", () => {
  const output = gpxToOutput(Buffer.from(gpx));
  console.log(output);
});

it("processes a big gpx", async () => {
  const p = path.resolve(
    import.meta.dirname,
    "../../..",
    "src/content/blog/holdsworth-jumbo/Mt_Holdsworth_Jumbo_Circuit.gpx",
  );
  const fileUrl = pathToFileURL(p);
  const output = await gpxPathToOutput(fileUrl);
  console.log(output);
});

# AccessAI dashboard

React + Vite + TypeScript dashboard (M4–M6) for the AccessAI smart glasses. It
shows live glasses video with detection boxes and 20/60/20 zones, connection
badges, GPS/floor/room/heading, an incremental three.js point cloud with labelled
markers, SOS alerts, the phone-pairing QR pages, the interactive 3D building map,
and the admin floor-plan editor/review pages.

Supabase is used only for admin email/password login. All live data comes from
the server websocket (`/ws/dashboard`).

## Setup

```powershell
cd dashboard
npm install
copy .env.example .env      # then fill in the values
npm run dev
```

Environment variables (Vercel project settings for deployment):

```dotenv
VITE_PUBLIC_URL=https://your-machine.your-tailnet.ts.net
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

Leave `VITE_PUBLIC_URL` empty for local development; Vite proxies `/api` and
`/ws` to `http://localhost:8000`.

## Build and deploy

```powershell
npm run build
```

Deploy the `dashboard/` folder to Vercel and set the three environment
variables. `vercel.json` rewrites client-side routes to `index.html`. The
server's `DASHBOARD_ORIGIN` must match the deployed dashboard origin.

## Pages

- `/login` - admin Supabase login or user pairing QR.
- `/` - interactive 3D building map with floor switch + "pair to phone" QR.
- `/user` - the signed-in user's live view.
- `/admin` - user list; pick a user to see their live view.
- `/admin/map` - upload a floor plan and mark origin, scale, north, walls,
  rooms, red zones and features.
- `/admin/review` - approve/reject submitted point clouds and pending red zones.
- `/pair?code=...` - phone-facing pairing form opened by the QR.

Floor-plan images live in the private `maps` bucket and are fetched through the
server's authenticated `/api/map/floors/{id}/image` route. The 3D view shows
approved red zones, room/feature markers, live markers and the user's current
position on the selected floor; only admins see the edit link.

## OpenPlan3D floor plans

Open `http://localhost:5173/floor-plan-demo` with Vite running to orbit the
ground-floor trace, switch to a top view, or download the interchange JSON.
The demo needs WebGL and runs without the API or a login. To try editing the
same plan, open [OpenPlan3D](https://app.openplan3d.com/) and choose
**Export → Import JSON**.

To import into AccessAI, download **interchange JSON** from OpenPlan3D, select
the matching story number in `/admin/map`, and use **Import OpenPlan3D walls**.
Set the image origin to the location of OpenPlan3D's (0, 0) and confirm that
the model's positive X and Z axes point right and down on the image. Calibrate
the image scale and north, review the overlay, then save. The importer replaces
the wall draft and cuts gaps for doors and open passages. AccessAI renders the
walls with its configured height and thickness. Accessibility annotations can
be maintained in the editor.

For the supplied sample, upload `building_plan/Ground Floor.png` as floor 0.
Use the image's top-left as the origin, north of 0°, and approximately
0.02459 m/px. The trace uses the drawing's 24 m horizontal reference. The
vertical dimension and scale bar differ from that reference, so verify
clearances and dimensions on site before using the plan for navigation.

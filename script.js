function getDistance(lat1, lon1, lat2, lon2){
  const R = 6371;
  const dLat = (lat2-lat1)*Math.PI/180;
  const dLon = (lon2-lon1)*Math.PI/180;

  const a =
    Math.sin(dLat/2)**2 +
    Math.cos(lat1*Math.PI/180)*
    Math.cos(lat2*Math.PI/180)*
    Math.sin(dLon/2)**2;

  const c = 2*Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R*c;
}

const avgSpeed = 15;
const chargePerKm = 0.5;

const stations=[
{name:"Central Park North",lat:40.7999,lon:-73.9550,bikes:9},
{name:"Times Square",lat:40.7580,lon:-73.9855,bikes:11},
{name:"Grand Central Terminal",lat:40.7527,lon:-73.9772,bikes:8},
{name:"Union Square",lat:40.7359,lon:-73.9911,bikes:14},
{name:"Washington Square Park",lat:40.7308,lon:-73.9973,bikes:7},
{name:"Wall Street",lat:40.7066,lon:-74.0090,bikes:12},
{name:"Brooklyn Bridge",lat:40.7061,lon:-73.9969,bikes:6},
{name:"Columbus Circle",lat:40.7681,lon:-73.9819,bikes:10},
{name:"Battery Park",lat:40.7033,lon:-74.0170,bikes:5},
{name:"High Line Park",lat:40.7479,lon:-74.0049,bikes:9},
{name:"Chinatown",lat:40.7158,lon:-73.9970,bikes:8},
{name:"East Village",lat:40.7265,lon:-73.9815,bikes:10},
{name:"SoHo",lat:40.7233,lon:-74.0020,bikes:7},
{name:"Harlem 125th",lat:40.8075,lon:-73.9457,bikes:13},
{name:"Lower East Side",lat:40.7179,lon:-73.9859,bikes:6}
];

document.getElementById("stationCount").textContent = stations.length;

const map = L.map('map').setView([40.75,-73.98],13);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
 attribution:'&copy; OpenStreetMap contributors'
}).addTo(map);

fetch('https://gbfs.citibikenyc.com/gbfs/en/station_status.json')
.then(res=>res.json())
.then(data=>{
  data.data.stations.forEach(station=>{
    const popup=`
      <strong>${station.name}</strong><br>
      🚲 Bikes: ${station.bikes_available}<br>
      🅳 Docks: ${station.docks_available}<br>
      📍 (${station.lat}, ${station.lon})
    `;

    L.marker([station.lat,station.lon])
      .addTo(map)
      .bindPopup(popup);
  });
});

stations.forEach((station,index)=>{
  const next=stations[(index+1)%stations.length];

  const distance=getDistance(
    station.lat,station.lon,
    next.lat,next.lon
  ).toFixed(2);

  const time=((distance/avgSpeed)*60).toFixed(0);
  const cost=(distance*chargePerKm).toFixed(2);

  const popup=`
    <strong>${station.name}</strong><br>
    🚲 Bikes: ${station.bikes}<br>
    📍 Next: ${next.name}<br>
    📏 Distance: ${distance} km<br>
    ⏱️ Time: ${time} mins<br>
    💵 Cost: $${cost}
  `;

  L.marker([station.lat,station.lon])
    .addTo(map)
    .bindPopup(popup);
});

const routeCoords=stations.map(s=>[s.lat,s.lon]);
L.polyline(routeCoords,{color:'blue'}).addTo(map);
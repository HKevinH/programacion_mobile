export const environment = {
  production: true,
  apiUrl: 'https://mobile.juanobando.dev/api',
  wsUrl: 'https://mobile.juanobando.dev',
  // apiUrl: 'http://localhost:3000/api',
  // wsUrl: 'http://localhost:3000',
  // Leaflet uses OpenStreetMap tiles by default. Change to 'mapbox' when needed.
  mapProvider: 'leaflet' as 'leaflet' | 'mapbox',
  mapboxToken:
    'pk.eyJ1IjoiaGtldmluaCIsImEiOiJjbWx1eWtjY24wMmtwM2pxMndjeG41N3BsIn0._tkY0GrJ-UZnt5smMTpCrA',
  mapboxStyleUrl: 'mapbox://styles/hkevinh/cmluynvuo005u01rzfgc3216b',
  pushNotificationsEnabled: true,
  iosPushPresentationEnabled: false,
  iosPushPresentationOptions: ['badge', 'sound', 'alert'],
  firebase: {
    apiKey: "AIzaSyDt12jfEcRAZ_L6spap48XVvfWvWSAerqs",
    authDomain: "proyecto-mobile-13a11.firebaseapp.com",
    projectId: "proyecto-mobile-13a11",
    storageBucket: "proyecto-mobile-13a11.firebasestorage.app",
    messagingSenderId: "752487025296",
    appId: "1:752487025296:web:d43e6420cbd3884f84a615",
    measurementId: "G-BBD3SXB565"
  },
};

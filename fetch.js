import express from 'express';

const app = express();
const port = 3000;

// AMTOVZ_CSV_LV95.csv laden und in ein Array umwandeln
import fs from 'node:fs/promises';
let places = [];
fs.readFile('ortschaftenverzeichnis_plz_2056.csv/AMTOVZ_CSV_LV95/AMTOVZ_CSV_LV95.csv', 'utf-8')
  .then(data => {
    const lines = data.split('\n');
    lines.forEach((line, index) => {
      if (index === 0) return; // Header überspringen
      const [place, zip] = line.split(';');
      places.push({ place, zip });
    });
    console.log('Ortschaften geladen:', places.length);
  })
  .catch(err => {
    console.error('Fehler beim Lesen der Datei:', err);
  });


app.get('/weather/:location', (request, response) => {
  const location = request.params.location;
  console.log(`Anfrage für Wetterdaten von: ${location}`);
  const place = places.find(o => o.place.toLowerCase() === location.toLowerCase());
  if (!place) {
    return response.status(404).send('Ort nicht gefunden');
  }

  fetch(`https://app-prod-ws.meteoswiss-app.ch/v1/plzDetail?plz=${place.zip}00`)
    .then(res => {
      if (!res.ok) {
        throw new Error(`Fehler beim Abrufen der Wetterdaten: ${res.status}`);
      }
      return res.json();
    })
    .then(data => {
      response.json(data);
    })
    .catch(err => {
      console.error(err);
      response.status(500).send('Fehler beim Abrufen der Wetterdaten');
    });
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});

# RecycleApp Backend

Backend simplu pentru frontend-ul tau Expo / React Native. Am ales o varianta fara dependente externe obligatorii, ca sa il poti porni imediat cu Node.js si sa intelegi usor cum este legat de aplicatia mobila.

## Ce face

- login simplu pe baza de email
- profil utilizator
- lista magazine partenere
- lista puncte de reciclare
- istoric reciclari
- statistici pentru ecranul Impact
- cautare rapida pentru sortarea deseurilor
- endpoint de scanare/simulare pentru QR

## Structura

```text
backend/
  data/
    db.json                # se creeaza automat la prima pornire
  src/
    db.js
    seed-data.js
    server.js
  package.json
  README.md
```

## Pornire

Ai nevoie doar de Node.js instalat.

```bash
cd backend
node src/server.js
```

sau

```bash
npm start
```

Pentru a readuce datele demo la starea initiala:

```bash
npm run reset-data
```

Serverul porneste implicit pe:

```text
http://localhost:4000
```

## Endpoint-uri

### Publice

- `GET /api/health`
- `POST /api/auth/login`
- `GET /api/shops`
- `GET /api/recycling-points`
- `GET /api/waste-guide/search?q=plastic`

### Cu autentificare Bearer

- `POST /api/auth/logout`
- `GET /api/me`
- `PATCH /api/me`
- `GET /api/home`
- `GET /api/recycled-items?period=month`
- `GET /api/recycled-items?period=alltime`
- `GET /api/impact?period=weeks`
- `GET /api/impact?period=months`
- `GET /api/impact?period=years`
- `POST /api/scans`

## Exemple rapide

### 1. Login

Request:

```json
{
  "email": "demo@recycle.app"
}
```

Raspuns:

```json
{
  "token": "....",
  "isNewUser": false,
  "user": {
    "id": "user_demo",
    "email": "demo@recycle.app",
    "name": "Eco Friend"
  }
}
```

### 2. Home

Trimite header:

```text
Authorization: Bearer TOKENUL_TAU
```

si cere:

```text
GET /api/home
```

### 3. Simulare scanare

```json
{
  "wasteTypeId": "plastic",
  "weightKg": 1.5,
  "pointId": "point_1",
  "source": "qr-scan"
}
```

## Cum il pui langa frontend

Recomandarea curata este:

```text
RecycleApp/
RecycleApp-backend/
```

sau

```text
project-root/
  frontend/
  backend/
```

Frontend-ul tau actual este un proiect Expo, deci backend-ul nu se pune in `src/screens`. El sta separat si este apelat prin `fetch`.

## Ce modifici in frontend

### 1. Creezi un helper API

In frontend, adauga un fisier de genul:

```text
src/services/api.js
```

Exemplu:

```js
const API_BASE_URL = "http://192.168.X.X:4000/api";

export async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {})
    },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "API request failed");
  }
  return data;
}
```

Important:

- pe telefon fizic nu folosesti `localhost`
- folosesti IP-ul local al calculatorului tau, de exemplu `http://192.168.1.10:4000/api`
- telefonul si calculatorul trebuie sa fie pe aceeasi retea Wi-Fi

### 2. LoginScreen

In loc de:

```js
onPress={() => navigation.navigate('Onboarding')}
```

faci:

```js
const result = await apiRequest("/auth/login", {
  method: "POST",
  body: { email }
});

// salvezi tokenul local si navighezi mai departe
navigation.navigate("Onboarding");
```

### 3. HomeScreen

Inlocuiesti datele hardcodate:

- `shops`
- `recentItems`
- `points`

cu date venite din:

```text
GET /api/home
```

### 4. ShopsScreen

Inlocuiesti array-ul local cu:

```text
GET /api/shops
```

### 5. NearestPointsScreen

Inlocuiesti lista `points` cu:

```text
GET /api/recycling-points
```

sau, daca vei cere locatie din telefon:

```text
GET /api/recycling-points?lat=47.024&lng=28.832
```

### 6. RecycledListScreen

Pentru tab-uri:

- `month` -> `GET /api/recycled-items?period=month`
- `alltime` -> `GET /api/recycled-items?period=alltime`

### 7. ImpactScreen

Pentru cele 3 tab-uri:

- `weeks` -> `GET /api/impact?period=weeks`
- `months` -> `GET /api/impact?period=months`
- `years` -> `GET /api/impact?period=years`

### 8. QRCodeScreen

Butonul tau de simulare poate chema:

```text
POST /api/scans
```

cu payload de genul:

```json
{
  "wasteTypeId": "plastic",
  "weightKg": 1.5,
  "pointId": "point_1",
  "source": "qr-scan"
}
```

## Observatii importante despre frontend-ul tau

- `App.js` din proiectul trimis este acum doar un placeholder simplu
- ecranele reale exista in `src/screens`
- Firebase este doar configurat placeholder si nu este folosit complet
- aplicatia este, in momentul de fata, in principal UI + date mock

## Ce as face eu mai departe

1. Mut backend-ul langa proiectul tau real
2. Fac un fisier `src/services/api.js` in frontend
3. Leg pe rand: `LoginScreen`, `HomeScreen`, `ShopsScreen`, `NearestPointsScreen`, `RecycledListScreen`, `ImpactScreen`, `QRCodeScreen`
4. Daca vrei productie, inlocuim loginul simplu cu Firebase Auth sau JWT real

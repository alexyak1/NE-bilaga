# NE-bilaga Tax Preparation Wizard

A step-by-step tax preparation wizard for Swedish sole traders (enskild firma) to prepare their NE-bilaga, following the official Skatteverket form structure.

<img width="837" height="800" alt="Screenshot 2026-01-05 at 14 42 21" src="https://github.com/user-attachments/assets/30e046d0-4e59-477a-9ea8-f3412ca76b90" />
## Tech Stack

- **Backend**: PHP 8.3 with FPM
- **Frontend**: Vanilla JavaScript with Alpine.js
- **Styling**: Custom CSS with DM Sans font
- **Infrastructure**: Docker with Nginx reverse proxy

## Quick Start

### Prerequisites

- Docker and Docker Compose installed

### Running the Application

1. Start the containers:

```bash
docker-compose up -d
```

2. Install PHP dependencies:

```bash
docker-compose exec php composer install
```

3. Open your browser to [http://localhost:8080](http://localhost:8080)

### Stopping the Application

```bash
docker-compose down
```

## Wizard Steps (7 Steps)

| Step | Title | Fields |
|------|-------|--------|
| 1 | Intäkter | R1, R2 |
| 2 | Kostnader | R5, R6, R7, R8 |
| 3 | Avskrivningar & Lager | R10, Varulager |
| 4 | Bokfört Resultat | R11 (calculated) |
| 5 | Skattemässiga Justeringar | R13, R14, R16 → R17, R21 |
| 6 | Avdrag & Egenavgifter | R34, R38, R40, R41 → R42, R43 |
| 7 | NE Preview | R47 (överskott) / R48 (underskott) |

## NE-bilaga Field Mappings

### Resultaträkning (Income Statement)

| Field | Swedish Name | Description |
|-------|--------------|-------------|
| R1 | Momspliktiga intäkter | VAT-taxable revenue |
| R2 | Momsfria intäkter | VAT-exempt revenue |
| R5 | Varor, material, tjänster | Goods, materials, services |
| R6 | Övriga externa kostnader | Other external costs |
| R7 | Anställd personal | Employee costs |
| R8 | Räntekostnader | Interest expenses |
| R10 | Avskrivningar | Depreciation |
| R11 | Bokfört resultat | Bookkeeping result |

### Skattemässiga Justeringar (Tax Adjustments)

| Field | Swedish Name | Description |
|-------|--------------|-------------|
| R12 | Bokfört resultat | Carried from R11 |
| R13 | Ej avdragsgilla kostnader | Non-deductible costs (+) |
| R14 | Ej skattepliktiga intäkter | Non-taxable income (-) |
| R16 | Ej bokförda avdrag | Unbooked deductions (-) |
| R17 | Sammanlagt resultat | Total result |
| R21 | Min andel av resultatet | My share of result |

### Avdrag och Egenavgifter (Deductions)

| Field | Swedish Name | Description |
|-------|--------------|-------------|
| R34 | Periodiseringsfond | Tax allocation reserve (max 30%) |
| R38 | Pensionssparavdrag | Pension savings deduction |
| R39 | Särskild löneskatt | Special payroll tax (24.26% of R38) |
| R40 | Debiterade egenavgifter | Previous year's self-employment contributions |
| R41 | Påförda egenavgifter | Assessed self-employment contributions |
| R42 | Resultat före egenavgifter | Result before current year contributions |
| R43 | Årets egenavgifter | Current year's contributions (28.97%) |

### Slutligt Resultat (Final Result)

| Field | Swedish Name | Description |
|-------|--------------|-------------|
| R47 | Överskott | Taxable surplus (profit) |
| R48 | Underskott | Deficit (loss to carry forward) |

## Calculation Formula

```
R11 = (R1 + R2) - (R5 + R6 + R7 + R8) - R10 + Lagerförändring
R17 = R11 + R13 - R14 - R16
R21 = R17 (for sole trader without partners)
R42 = R21 - R34 - R38 + R39 + R40 + R41
R43 = R42 × 0.2897 (if R42 > 0)
R47 = max(0, R42 - R43)
R48 = max(0, -(R42 - R43))
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/calculate` | POST | Calculate full NE result |

### Calculate Endpoint

**Request:**

```json
{
    "R1": 205000,
    "R2": 0,
    "R5": 45000,
    "R6": 5000,
    "R7": 0,
    "R8": 0,
    "R10": 10000,
    "R13": 0,
    "R14": 2000,
    "R16": 500,
    "R34": 20000,
    "R38": 0,
    "R40": 5000,
    "R41": 4200,
    "inventoryStart": 5000,
    "inventoryEnd": 5000
}
```

**Response:**

```json
{
    "success": true,
    "data": {
        "neFields": {
            "R1": 205000,
            "R11": 145000,
            "R17": 142500,
            "R21": 142500,
            "R42": 123300,
            "R43": 35722,
            "R47": 87578,
            "R48": 0
        },
        "summary": {
            "bokfortResultat": 145000,
            "overskott": 87578,
            "underskott": 0
        }
    }
}
```

## Design System

### Colors (HSL)

- `--primary`: 142 25% 45% (Sage green)
- `--background`: 40 33% 98% (Warm off-white)
- `--foreground`: 220 20% 25% (Slate)
- `--muted`: 40 20% 94%
- `--accent`: 142 25% 92%

### Typography

- Font: DM Sans (Google Fonts)
- Minimal Scandinavian aesthetic
- Soft shadows, rounded corners (xl)

## Development

### Local PHP Development

```bash
cd api
composer install
php -S localhost:8000 -t public
```

### Frontend Development

The frontend uses vanilla JavaScript with Alpine.js - no build step required.

## License

MIT

# Practical 2: Library Fine Calculator

## Aim
Calculate a library fine at Rs. 5 per late day using a custom Node.js module and the Day.js npm package.

## Requirements
- Node.js and npm
- No database is used. Sample student details and dates are stored in variables.

## Install dependency
Run inside this folder:
```bash
npm install
```

## Run
```bash
npm start
```
Or:
```bash
node app.js
```

## Files
- `app.js`: imports the custom module and displays the fine.
- `fineCalculator.js`: calculates late days with Day.js and applies the fine.
- `package.json`: declares Day.js as a dependency.

Dates use the YYYY-MM-DD format. Edit the sample values in `app.js` to try other cases.

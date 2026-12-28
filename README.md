# TipTally

Split the tip, skip the math. TipTally is a React app for splitting a restaurant bill, where each person pays for their own items plus their share of tax and tip.

## Features

- Tax rate and bill total calculated from the subtotal and tax
- 2 to 5 people, or a custom number up to 50
- Tip of 5%, 10%, 15%, 20% or a custom percentage
- Tax, tip and amount to pay for each person
- A running "subtotal left to cover" bar
- Works on phones and desktops

## How to use it

1. Enter the bill's **subtotal** and **tax**. The total appears automatically.
2. Choose the **number of people**.
3. Choose the **tip** percentage.
4. For each person, enter the subtotal of **their own items** (before tax).
5. Watch the **subtotal left to cover** bar. When it shows **All covered**, everyone's items are accounted for. **Over by** means too much has been entered.

Each person pays the amount shown next to **Pays** on their card.

## How it calculates

| Value        | Calculation                                  |
| ------------ | -------------------------------------------- |
| Total        | subtotal + tax                               |
| Tax rate     | tax ÷ subtotal                               |
| Person's tax | their subtotal × tax rate                    |
| Person's tip | their subtotal × tip percentage (before tax) |
| Person pays  | their subtotal + tax + tip                   |

Amounts are in US dollars. Shares are rounded to the cent, so one person may pay a cent more or less than another. When the items add up to the subtotal, the tax shares add up to the bill's tax.

## Running the app

The app uses React, Vite and Tailwind CSS v4. You need [Node.js](https://nodejs.org) installed.

1. Install the dependencies:

   ```bash
   npm install
   npm install tailwindcss @tailwindcss/vite
   ```

2. Add the Tailwind plugin in `vite.config.js`:

   ```js
   import { defineConfig } from "vite";
   import react from "@vitejs/plugin-react";
   import tailwindcss from "@tailwindcss/vite";

   export default defineConfig({
     plugins: [react(), tailwindcss()],
   });
   ```

3. Start the development server, then open the address it prints:

   ```bash
   npm run dev
   ```

## Main files

| File                 | Purpose                           |
| -------------------- | --------------------------------- |
| `src/App.jsx`        | The interface and calculations    |
| `src/index.css`      | Tailwind import and color palette |
| `public/favicon.ico` | Browser tab icon                  |

## Colors

| Color     | Hex       |
| --------- | --------- |
| Teal      | `#0D9488` |
| Dark teal | `#0F766E` |
| Coral     | `#FF6B57` |

FOODEXPRESS - NODE.JS FOOD DELIVERY APPLICATION
================================================

CONTENTS
--------
server.js             Node.js HTTP backend and REST API
RunApp.bat            Double-click to start the application on Windows
public/index.html     Frontend page
public/style.css      Responsive application styling
public/app.js         Browser JavaScript and Fetch API calls
public/images/        Local food images used by the application

REQUIREMENTS
------------
1. Windows 10/11
2. Node.js (LTS recommended)
   Download: https://nodejs.org/

No npm install is required. This project uses only Node.js built-in modules.

HOW TO RUN
----------
1. Extract the complete ZIP file to a folder.
2. Open the extracted FoodExpress_NodeJS folder.
3. Double-click RunApp.bat.
4. Your browser should open http://localhost:3000.
5. Keep the black command window open while using the app.
6. To stop the server, click the command window and press Ctrl+C.

If the browser does not open automatically, type this address:
http://localhost:3000

FEATURES
--------
- View available restaurants
- View restaurant menus
- Add food to cart
- Increase/decrease quantities and remove items
- Enter a delivery address
- Place an order
- View order confirmation and Order ID
- Track an order using its Order ID

API ENDPOINTS
-------------
GET  /api/restaurants
GET  /api/restaurants/:id/menu
POST /api/orders
GET  /api/orders/:id

SAMPLE ORDER REQUEST
--------------------
POST http://localhost:3000/api/orders
Content-Type: application/json

{
  "restaurantId": 1,
  "items": [
    { "item": "Paneer Butter Masala", "qty": 1 },
    { "item": "Butter Naan", "qty": 2 }
  ],
  "address": "Flat 101, Hyderabad, Telangana"
}

IMPORTANT NOTES
---------------
- This is a classroom/demo project. It does not process real payments.
- Data is stored in memory. Orders are cleared when the server restarts.
- The order status remains "Placed"; live delivery tracking is not implemented.
- The app uses local image files, so the food images work without an internet connection.
- Google Fonts may need internet access; fallback fonts are included.
- If port 3000 is already in use, stop the other application using it or change PORT in server.js.

PROJECT TECHNOLOGIES
--------------------
Frontend: HTML5, CSS3, JavaScript
Backend: Node.js built-in HTTP module
Communication: REST API, JSON, Fetch API
File handling: Node.js fs and path modules

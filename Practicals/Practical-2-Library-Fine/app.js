// Practical 2: Library Fine Calculator (No database)
const calculateFine = require("./fineCalculator");

const studentName = "Ravi";
const dueDate = "2026-12-20";
const returnDate = "2026-12-24";

try {
  const result = calculateFine(dueDate, returnDate);

  console.log("\nLIBRARY FINE DETAILS");
  console.log("Student Name:", studentName);
  console.log("Due Date:", dueDate);
  console.log("Return Date:", returnDate);
  console.log("Late Days:", result.lateDays);
  console.log("Fine Amount: Rs.", result.fine);
} catch (error) {
  console.error("Error:", error.message);
}

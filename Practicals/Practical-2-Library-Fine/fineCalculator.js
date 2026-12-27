// Custom module: Rs. 5 fine per late day.
const dayjs = require("dayjs");

function calculateFine(dueDate, returnDate) {
  const due = dayjs(dueDate).startOf("day");
  const returned = dayjs(returnDate).startOf("day");

  if (!due.isValid() || !returned.isValid()) {
    throw new Error("Enter valid dates in YYYY-MM-DD format.");
  }

  const lateDays = Math.max(0, returned.diff(due, "day"));
  return {
    lateDays,
    fine: lateDays * 5
  };
}

module.exports = calculateFine;

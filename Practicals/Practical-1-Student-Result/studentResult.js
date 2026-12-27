// Practical 1: Student Result Processing (No database)

const students = [
  { name: "Ravi", marks: [80, 75, 90] },
  { name: "Sita", marks: [65, 70, 60] },
  { name: "Arun", marks: [45, 50, 55] },
  { name: "Priya", marks: [30, 35, 40] },
  { name: "Kiran", marks: [90, 85, 95] }
];

function calculateTotal(marks) {
  return marks.reduce((sum, mark) => sum + mark, 0);
}

function calculatePercentage(total) {
  return total / 3;
}

function calculateGrade(percentage) {
  if (percentage >= 75) return "A";
  if (percentage >= 60) return "B";
  if (percentage >= 40) return "C";
  return "Fail";
}

// map() creates results for all students.
const results = students.map((student) => {
  const total = calculateTotal(student.marks);
  const percentage = calculatePercentage(total);
  return {
    name: student.name,
    total,
    percentage: Number(percentage.toFixed(2)),
    grade: calculateGrade(percentage)
  };
});

console.log("\nALL STUDENT RESULTS");
console.table(results);

// filter() lists students who passed.
const passedStudents = results.filter(
  (student) => student.grade !== "Fail"
);
console.log("\nPASSED STUDENTS");
console.table(passedStudents);

// reduce() calculates the class average percentage.
const totalPercentage = results.reduce(
  (sum, student) => sum + student.percentage, 0
);
const classAverage = totalPercentage / results.length;
console.log("\nClass Average:", classAverage.toFixed(2) + "%");

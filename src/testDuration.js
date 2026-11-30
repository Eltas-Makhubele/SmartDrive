
const startTime = "08:00";

const [hours, minutes] = startTime.split(":").map(Number);

const start = new Date();
start.setHours(hours, minutes, 0, 0);

const end = new Date(start);
end.setMinutes(end.getMinutes() + 15);

const endTime = end.toTimeString().slice(0, 5);

console.log("Lesson starts:", startTime);
console.log("Lesson ends:", endTime);
console.log("Duration: 15 minutes");

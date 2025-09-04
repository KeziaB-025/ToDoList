const express = require("express");
//Imports the CORS middleware that enables cross-origin resource sharing. 
// This is crucial for security, allowing your frontend to communicate with the backend server safely.
const cors = require("cors");
//Adds middleware that parses incoming request bodies. 
// This converts raw request data into JavaScript objects that your routes can easily access.
const bodyParser = require("body-parser");
const fs = require("fs");

const app = express();
//Creates an empty array to store tasks
let tasks = [];

// Load tasks.json if exists
//fs.existsSync("tasks.json")=>This checks on the server’s file system if tasks.json file exists
if (fs.existsSync("tasks.json")) {
  //JSON.parse(...)=> Converts that JSON string into a real JavaScript object/array.
  //If parsing fails (maybe the file is corrupted, empty, or invalid JSON)=> catch block
 //the code just sets tasks = [].
  try { tasks = JSON.parse(fs.readFileSync("tasks.json")); } catch { tasks = []; }
}

app.use(cors()); // handles CORS
app.use(bodyParser.json()); // handles JSON bodies

// Get tasks
app.get("/tasks", (req, res) => {
  res.json(tasks);
});

// Add new task
app.post("/tasks", (req, res) => {
  const newTask = { id: Date.now(), text: req.body.text, completed: !!req.body.completed };
  tasks.push(newTask);
  fs.writeFileSync("tasks.json", JSON.stringify(tasks));
  res.json(newTask);
});

// Update task
app.put("/tasks/:id", (req, res) => {
  //The .find() method is used on arrays. 
  // It searches the array and returns the first element that matches a condition.
  //tasks => your array of task objects.
  //.find(t => …) => goes through each task in that array.
  // String(t.id) === req.params.id => checks if the task’s id matches the id in the request URL.
  const task = tasks.find(t => String(t.id) === req.params.id);
  if (!task) return res.status(404).send("Not found");
  //!! is a universal fixer to make sure you always store true or false 
  // instead of values like strings, numbers, or undefined.
  //Think of !! as a yes/no filter:
  //Anything that "counts as something" =>  true.
   //Anything empty or missing =>  false.
  task.completed = !!req.body.completed;
  //JSON.stringify(tasks) = converts your tasks array (JavaScript object) into a JSON string 
  // so it can be stored in the file.
  fs.writeFileSync("tasks.json", JSON.stringify(tasks));
  //.json(task) => Send task object back as a JSON response to the frontend.
  res.json(task);
});

// Delete task
app.delete("/tasks/:id", (req, res) => {
  //.filter() is a JavaScript array method. 
  // It goes through each element of the array.
  // It keeps only the elements that match a condition.
  // It creates a new array (it doesn’t change the old one).
  //.filter(t => String(t.id) !== req.params.id) => goes through each task t:
  // If the task’s id is NOT equal to the id in the request URL => keep it.
  // If it is equal => remove it.
  tasks = tasks.filter(t => String(t.id) !== req.params.id);
  //it writes the updated array (with the deleted task removed) back to your JSON file
  fs.writeFileSync("tasks.json", JSON.stringify(tasks));
  //This sends a simple JSON response to the frontend
  //So the client knows the delete worked.
  res.json({ success: true });
});

app.listen(3000, () => console.log("Server running at http://localhost:3000/"));

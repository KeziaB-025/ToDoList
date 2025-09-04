const inputBox = document.getElementById("input-box");
const listContainer = document.getElementById("list-container");
const API_URL = "http://localhost:3000/tasks";

async function showTask() {
  //listContainer=> js variable on line 2
  listContainer.innerHTML = "";
  //This line sends a request to the server to get all tasks. 
  const res = await fetch(API_URL);
  //This line takes the server's response 
  // and converts it into a JavaScript array of tasks.
  const tasks = await res.json();
  //This starts a loop that will go through each task in our array, 
  // one at a time.
  tasks.forEach(task => {
    //Creates a new list item element in the HTML. 
    const li = document.createElement("li");
    //textContent=> Is a property of the DOM (Document Object Model)
    //Is used to set/get text content of HTML elements
    //task is an object that contains 
    // multiple pieces of information about your task.
    //The actual message (task.text)
    //An ID number (task.id)
    li.textContent = task.text;
    //dataset.id is a special way 
    // to store hidden information in HTML elements. 
    //.id=>  The server automatically assigns this
    li.dataset.id = task.id;
    //classList triggers CSS rules by adding or removing 
    // classes that your CSS is watching for
    //adds the checked.png img and strikethrough effect 

    if (task.completed) li.classList.add("checked");
    const span = document.createElement("span");
    //The \u00d7 is just a special way of writing the × character.
    span.innerHTML = "\u00d7";
    //Adds the delete(x) button to our task.
    li.appendChild(span);
    //Finally, adds our complete task 
    // (with text and delete button) to the list.
    listContainer.appendChild(li);
  });
}


async function addTask() {
  //inputBox.value gets the current text from the input box
//B.trim() removes any extra spaces from the beginning and end
//inputBox is the variable name stated in line 1
  if (!inputBox.value.trim()) { alert("You didn't enter anything"); return; }
  //fetch() is a built-in browser function for making HTTP requests
  //API_URL is the address where our server listens for new tasks
  //await makes the function pause here until the server responds
  await fetch(API_URL, {
    //POST=> specifies that we're sending new data to the server.
    method: "POST",
    //This tells the server that we're sending JSON-formatted data. 
    //application/json =>standard label that all web servers and browsers understand
    headers: { "Content-Type": "application/json" },
    //JSON.stringify() converts JavaScript objects into JSON format
   //text: inputBox.value.trim() takes the task text from the input box
   //completed: false marks the task as incomplete
    body: JSON.stringify({ text: inputBox.value.trim(), completed: false })
  });
  //After successfully sending the task, 
  //this clears the input box so you can enter another task.
  inputBox.value = '';
  //Finally, this updates the task list to show the newly added task.
  showTask();
}

listContainer.addEventListener("click", async (e) => {
  //.target finds exactly where the click happened
  //the closest("li") part means "find the nearest list item (li) 
  // that contains what was clicked
  const li = e.target.closest("li");
  //This line checks if we actually found a task. 
  // If not (like if someone clicked outside a task), 
  // it stops the function right here.
  if (!li) return;
  const id = li.dataset.id;

  //This line checks if the click was on the delete button (×). 
  // the delete button is inside a SPAN tag
  if (e.target.tagName === "SPAN") {
    //If it was the delete button, 
    // this line sends a request to delete the task from the server. 
    // The DELETE method tells the server to remove this task.
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    //After deleting, this refreshes the task list 
    // to remove the deleted task from view.
    showTask();
    return;
  }

  //If it wasn't the delete button (so they clicked the task itself),
  // this line toggles the "checked" class on and off.
  li.classList.toggle("checked");
  //.contains() checks if the task is currently checked or unchecked.
  //if checked then it moves to the next line
  const completed = li.classList.contains("checked");
  //This sends an update to the server
  await fetch(`${API_URL}/${id}`, {
    //The PUT method is used for updating existing information.
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    //if checked=> completed
    body: JSON.stringify({ completed })
  });
  // no showTask() here → keeps your visual state
});

showTask();

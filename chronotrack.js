//Store the uploaded JSON data globally
let appData = null;
//Event listeners for file upload and save button
document.getElementById('jsonFileInput').addEventListener('change', loadFile);
document.getElementById('saveGoalsBtn').addEventListener('click', updateGoals);
//Load and parse the uploaded JSON file 
function loadFile(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const json = JSON.parse(e.target.result);
      appData = json;
      renderActivities(json.activities || []);
      renderGoals(json.goals || []);
      document.getElementById('saveGoalsBtn').disabled = false;
    } catch (err) {
      alert('Invalid JSON file.');
      console.error(err);
    }
  };
  reader.readAsText(file);
}
//Display activites in the table with colour coded status
function renderActivities(activities) {
  const tbody = document.querySelector('#activitiesTable tbody');
  tbody.innerHTML = '';
  activities.forEach(activity => {
    const tr = document.createElement('tr');
    //Activity name column
    const nameTd = document.createElement('td');
    nameTd.textContent = activity.name || '';
    //Category column
    const categoryTd = document.createElement('td');
    categoryTd.textContent = activity.category || '';
    const durationTd = document.createElement('td');
    durationTd.textContent = activity.duration || 0;
    //Status badge column
    const productivityTd = document.createElement('td');
    const badge = document.createElement('span');
    const level = getProductivityLevel(activity.duration);
    badge.textContent = level.label;
    badge.className = `productivity-badge ${level.className}`;
    productivityTd.appendChild(badge);
    //Add all columns to row
    tr.appendChild(nameTd);
    tr.appendChild(categoryTd);
    tr.appendChild(durationTd);
    tr.appendChild(productivityTd);
    tbody.appendChild(tr);
  });
}
//Red = 120+ minutes, yellow = 60-119 minutes, green = under 60 minutes
function getProductivityLevel(duration) {
  if (duration >= 120) {
    return { label: 'Excessive', className: 'low' };
  } else if (duration >= 60) {
    return { label: 'Moderate', className: 'medium' };
  } else {
    return { label: 'Healthy', className: 'high' };
  }
}
//Display goals with editable input fields 
function renderGoals(goals) {
  const container = document.getElementById('goalsContainer');
  container.innerHTML = '';
  goals.forEach((goal, index) => {
    const div = document.createElement('div');
    div.className = 'goal-item';
    const label = document.createElement('label');
    label.textContent = goal.title || `Goal ${index + 1}:`;
    const input = document.createElement('input');
    input.type = 'number';
    input.min = '0';
    input.value = goal.target || 0;
    input.dataset.index = index;
    div.appendChild(label);
    div.appendChild(input);
    container.appendChild(div);
  });
}
//Save updated goals and trigger file download
function updateGoals() {
  if (!appData || !Array.isArray(appData.goals)) return;
  const inputs = document.querySelectorAll('#goalsContainer input[type="number"]');
  inputs.forEach(input => {
    const index = parseInt(input.dataset.index, 10);
    const value = Number(input.value);
    if (!isNaN(value)) {
      appData.goals[index].target = value;
    }
  });
  //Display JSON on the screen
  const output = document.getElementById('outputJSON');
  output.textContent = JSON.stringify(appData, null, 2);
  //Download the file
  const jsonString = JSON.stringify(appData, null, 2);
  const blob = new Blob ([jsonString], {type: 'application/json'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'updatedGoals.json';
  link.click();
}

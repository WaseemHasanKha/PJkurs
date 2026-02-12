function calcBMR(gender, weight, height, age) {
  if (gender === 'male') return 10*weight + 6.25*height - 5*age + 5;
  return 10*weight + 6.25*height - 5*age - 161;
}

function calcTDEE(bmr, activity) {
  return bmr * activity;
}

function calcTrainingCalories(weight, strengthMin, strengthInt, steps, runKm, runInt) {
  let strength = 0, step = 0, run = 0;
  
  if (strengthMin > 0) {
    let base = 7; 
    if (strengthInt === 'light') base = 5; 
    if (strengthInt === 'hard') base = 9;
    strength = base * strengthMin * (weight / 75);
  }
  if (steps > 0) step = steps * 0.04 * (weight / 75);
  if (runKm > 0) run = weight * runKm * runInt;
  
  return { 
    strength: Math.round(strength), 
    steps: Math.round(step), 
    run: Math.round(run), 
    total: Math.round(strength + step + run) 
  };
}

function calcMacros(weight, targetCalories) {
  const protein = Math.round(2 * weight);
  const proteinKcal = protein * 4;
  const remaining = targetCalories - proteinKcal;
  const fatPct = 0.28;
  const fatKcal = remaining * fatPct;
  const carbKcal = remaining - fatKcal;
  return {
    protein: protein,
    fat: Math.round(fatKcal / 9),
    carbs: Math.round(carbKcal / 4)
  };
}

function updateVolumes() {
  const rows = document.querySelectorAll('#exercisesTable tr');
  rows.forEach((row, i) => {
    if (i === 0) return;
    const sets = parseFloat(row.querySelector('.sets').value) || 0;
    const reps = parseFloat(row.querySelector('.reps').value) || 0;
    const weight = parseFloat(row.querySelector('.weight').value) || 0;
    row.querySelector('.volume').textContent = Math.round(sets * reps * weight);
  });
}

function calculateAll() {
  updateVolumes();

  const gender = document.getElementById('gender').value;
  const age = parseFloat(document.getElementById('age').value) || 25;
  const weight = parseFloat(document.getElementById('weight').value) || 80;
  const height = parseFloat(document.getElementById('height').value) || 180;
  const activity = parseFloat(document.getElementById('activity').value) || 1.55;
  const goal = document.getElementById('goal').value;
  const strengthMin = parseFloat(document.getElementById('strengthMinutes').value) || 0;
  const strengthInt = document.getElementById('strengthIntensity').value;
  const steps = parseInt(document.getElementById('steps').value) || 0;
  const runKm = parseFloat(document.getElementById('runKm').value) || 0;
  const runInt = parseFloat(document.getElementById('runIntensity').value) || 1.0;

  const bmr = calcBMR(gender, weight, height, age);
  const tdee = calcTDEE(bmr, activity);
  const training = calcTrainingCalories(weight, strengthMin, strengthInt, steps, runKm, runInt);
  
  let target = tdee;
  let zielText = 'Gewicht halten';
  if (goal === 'lose_slow') { target = tdee - 300; zielText = 'Abnehmen langsam'; }
  if (goal === 'lose_fast') { target = tdee - 500; zielText = 'Abnehmen schnell'; }
  if (goal === 'gain') { target = tdee + 300; zielText = 'Muskelaufbau'; }
  
  const macros = calcMacros(weight, target);
  const totalBurned = Math.round(tdee + training.total);

  const html = `
    <h3 style="color:#2e7d32">📊 DEIN TAG</h3>
    
    <div style="background:#e8f5e8; padding:15px; margin:10px 0; border-left:5px solid #4caf50">
      <h4 style="margin:0">⚡ GRUNDBEDARF (ohne Training)</h4>
      <p style="font-size:20px; margin:5px 0"><b>${Math.round(tdee)} kcal</b></p>
      <small>Das brauchst du zum Gewicht halten</small>
    </div>

    <div style="background:#fff3e0; padding:15px; margin:10px 0; border-left:5px solid #ff9800">
      <h4 style="margin:0">🔥 TRAINING HEUTE</h4>
      <p style="font-size:18px; margin:5px 0"><b>${training.total} kcal</b></p>
      <small>Kraft: ${training.strength} | Schritte: ${training.steps} | Laufen: ${training.run}</small>
    </div>

    <div style="background:#e3f2fd; padding:15px; margin:10px 0; border-left:5px solid #2196f3">
      <h4 style="margin:0">🎯 GESAMTVERBRAUCH</h4>
      <p style="font-size:22px; margin:5px 0; color:#1976d2"><b>${totalBurned} kcal</b></p>
    </div>

    <div style="background:#f3e5f5; padding:15px; margin:10px 0; border-left:5px solid #9c27b0">
      <h4 style="margin:0">🍽️ ZIEL (${zielText})</h4>
      <p style="font-size:24px; margin:5px 0; font-weight:bold; color:#7b1fa2">${Math.round(target)} kcal</p>
    </div>

    <div style="background:#fff0f5; padding:15px; margin:10px 0; border-left:5px solid #e91e63">
      <h4 style="margin:0">🥩 MAKROS</h4>
      <p style="font-size:20px"><b>P:</b> ${macros.protein}g (2g/kg)</p>
      <p style="font-size:20px"><b>F:</b> ${macros.fat}g</p>
      <p style="font-size:20px"><b>C:</b> ${macros.carbs}g</p>
    </div>
  `;
  
  document.getElementById('output').innerHTML = html;
}

document.addEventListener('DOMContentLoaded', function() {
  document.querySelectorAll('.sets, .reps, .weight').forEach(input => {
    input.addEventListener('input', updateVolumes);
  });
});
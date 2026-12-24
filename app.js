const appliances = [];
const $ = (id) => document.getElementById(id);
const money = (n) => "₹" + n.toFixed(2);

function cUnits(watts, hours, days) {
  if (window.Module && Module._calculate_units) {
    return Module._calculate_units(watts, hours, days);
  }
  // Preview fallback until the C file is compiled to WebAssembly.
  return (watts * hours * days) / 1000;
}
function cBill(units) {
  if (window.Module && Module._calculate_bill) {
    return Module._calculate_bill(units);
  }
  // Same tariff logic as calculator.c, for preview before WebAssembly build.
  let remaining = units, energy = 0;
  if (remaining > 300) { energy += (remaining - 300) * 9; remaining = 300; }
  if (remaining > 200) { energy += (remaining - 200) * 7; remaining = 200; }
  if (remaining > 100) { energy += (remaining - 100) * 5; remaining = 100; }
  energy += remaining * 3;
  const subtotal = energy + 50;
  return subtotal * 1.05;
}

function render() {
  const totalUnits = appliances.reduce((sum, a) => sum + a.units, 0);
  const bill = cBill(totalUnits);
  let energyCharge = 0, remaining = totalUnits;
  if (remaining > 300) { energyCharge += (remaining - 300) * 9; remaining = 300; }
  if (remaining > 200) { energyCharge += (remaining - 200) * 7; remaining = 200; }
  if (remaining > 100) { energyCharge += (remaining - 100) * 5; remaining = 100; }
  energyCharge += remaining * 3;
  const duty = (energyCharge + 50) * 0.05;

  $("totalUnits").innerHTML = `${totalUnits.toFixed(2)} <small>kWh</small>`;
  $("totalBill").textContent = money(bill);
  $("applianceCount").textContent = appliances.length;
  $("energyCharge").textContent = money(energyCharge);
  $("duty").textContent = money(duty);
  $("grandTotal").textContent = money(bill);

  $("emptyState").hidden = appliances.length > 0;
  $("clearBtn").hidden = appliances.length === 0;
  $("applianceList").innerHTML = appliances.map((a, i) => `
    <div class="appliance-item">
      <div class="appliance-symbol">ϟ</div>
      <div class="appliance-info">
        <strong>${escapeHtml(a.name)}</strong>
        <span>${a.watts} W · ${a.hours} hrs/day · ${a.days} days</span>
      </div>
      <div class="appliance-units">${a.units.toFixed(2)}<small>kWh/month</small></div>
      <button class="remove-btn" type="button" aria-label="Remove ${escapeHtml(a.name)}" onclick="removeAppliance(${i})">×</button>
    </div>`).join("");

  const budget = Number($("budget").value);
  const status = $("budgetStatus");
  if (appliances.length === 0) {
    status.textContent = "Add appliances to check your budget.";
    status.className = "budget-status";
  } else if (Number.isFinite(budget) && budget >= 0 && bill > budget) {
    status.textContent = `Budget exceeded by ${money(bill - budget)}. Consider reducing usage.`;
    status.className = "budget-status over";
  } else {
    status.textContent = "Your estimated bill is within your budget.";
    status.className = "budget-status ok";
  }
}
function escapeHtml(value) {
  return value.replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
function removeAppliance(index) {
  appliances.splice(index, 1);
  render();
}
$("applianceForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = $("applianceName").value.trim();
  const watts = Number($("watts").value);
  const hours = Number($("hours").value);
  const days = Number($("days").value);
  if (!name || !Number.isFinite(watts) || watts < 0 ||
      !Number.isFinite(hours) || hours < 0 || hours > 24) {
    alert("Please enter a name, non-negative watts, and usage between 0 and 24 hours.");
    return;
  }
  appliances.push({name, watts, hours, days, units: cUnits(watts, hours, days)});
  event.target.reset();
  $("days").value = "30";
  render();
});
$("clearBtn").addEventListener("click", () => { appliances.length = 0; render(); });
$("budget").addEventListener("input", render);
render();

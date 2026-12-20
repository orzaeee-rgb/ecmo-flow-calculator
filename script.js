/*
 * Goal ECMO Flow Calculator
 *
 * Copyright (c) 2026 Perfusionist's SRH.
 *
 * Licensed under the MIT License.
 */

function calculateBSA(height, weight) {
    return Math.sqrt((height * weight) / 3600);
}

function calculateFlow(bsa, ci, percent) {
    return bsa * ci * (percent / 100);
}

function validateInputs(height, weight, ecmoMachine) {

    const heightEl = document.getElementById("height");
    const weightEl = document.getElementById("weight");
    const machineEl = document.getElementById("ecmoMachine");
    const errorEl = document.getElementById("errorMsg");

    const badHeight = !(height > 0);
    const badWeight = !(weight > 0);
    const badMachine = ecmoMachine === "";

    heightEl.classList.toggle("invalid", badHeight);
    weightEl.classList.toggle("invalid", badWeight);
    machineEl.classList.toggle("invalid", badMachine);

    let message = "";

    if (badHeight || badWeight) {
        message = "กรุณากรอก Height และ Weight ให้ถูกต้อง";
    } else if (badMachine) {
        message = "กรุณาเลือกเครื่อง ECMO";
    }

    errorEl.textContent = message;
    errorEl.classList.toggle("show", message !== "");

    return message === "";
}

function calculateECMO() {

    const height = parseFloat(document.getElementById("height").value);
    const weight = parseFloat(document.getElementById("weight").value);
    const ecmoMachine = document.getElementById("ecmoMachine").value;

    if (!validateInputs(height, weight, ecmoMachine)) {
        return;
    }

    // Mosteller BSA formula
    const bsa = calculateBSA(height, weight);

    saveHistory(height, weight, bsa, ecmoMachine);

    const cardiacIndexes = [2.4, 2.6, 2.8];

    let result = `
    <div class="report-header">
        <h2>Goal ECMO Flow Calculator</h2>
    </div>

    <div class="report-cards">

    <div class="info-card">
        <span>Height</span>
        <strong>${height} cm</strong>
    </div>

    <div class="info-card">
        <span>Weight</span>
        <strong>${weight} kg</strong>
    </div>

    <div class="info-card highlight">
        <span>BSA</span>
        <strong>${bsa.toFixed(2)} m²</strong>
    </div>

    <div class="info-card">
        <span>ECMO Machine</span>
        <strong>${ecmoMachine}</strong>
    </div>

</div>
`;

result += `
<div class="table-scroll">
<table class="result-table">
    <thead>
        <tr>
            <th>Flow %</th>
            <th>CI 2.4</th>
            <th>CI 2.6</th>
            <th>CI 2.8</th>
        </tr>
    </thead>
    <tbody>
`;

for (let percent = 10; percent <= 100; percent += 10) {
    result += `
        <tr>
            <td>${percent}%</td>
            <td>${calculateFlow(bsa, 2.4, percent).toFixed(2)}</td>
            <td>${calculateFlow(bsa, 2.6, percent).toFixed(2)}</td>
            <td>${calculateFlow(bsa, 2.8, percent).toFixed(2)}</td>
        </tr>
    `;
}

result += `
    </tbody>
</table>
</div>
<p class="result-note">Flow (L/min) = BSA × CI × Flow %</p>
`;

    const resultEl = document.getElementById("result");
    resultEl.innerHTML = result;
    resultEl.scrollIntoView({ behavior: "smooth", block: "start" });

}
 
function printResult() {

    const height = parseFloat(document.getElementById("height").value);
    const weight = parseFloat(document.getElementById("weight").value);
    const ecmoMachine = document.getElementById("ecmoMachine").value;

    if (!validateInputs(height, weight, ecmoMachine)) {
        return;
    }

    calculateECMO();
    window.print();

}

document.getElementById("btnCalculate")
    .addEventListener("click", calculateECMO);

document.getElementById("btnPrint")
    .addEventListener("click", printResult);

function saveHistory(height, weight, bsa, machine){

    const history =
        JSON.parse(localStorage.getItem("ecmoHistory")) || [];

    history.push({
        datetime: new Date().toLocaleString(),
        height: height,
        weight: weight,
        bsa: bsa.toFixed(2),
        machine: machine
    });

    localStorage.setItem(
        "ecmoHistory",
        JSON.stringify(history)
    );

}

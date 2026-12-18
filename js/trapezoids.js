// Right Rectangle Approximation

// Define the function that will be used to bound the area with the x-axis.
//const f = (x) => x * x; // f(x) = x^2
const f = (x) => 0.5* (x * x * x) - 1.5*(x*x) + 6; // f(x) = 0.5x^3 - 1.5x^2 + 6

const a = 0;            // Interval start
const b = 4;            // Interval end

// Create an array of data points for the function to draw a smooth curve
const steps = 40;    // Number of subintervals
const stepSize = (b - a) / steps;   // Calculate the step size
const curvePoints = [];
for (let i = 0; i <= steps; i++) {         // Increment the loop using integer values to avoid floating point arithmetic error.
    const x = a + i * stepSize;
    curvePoints.push({ x: x, y: f(x) });    // Push each (x, f(x)) into the array of points
}

// Define trapezoids and calculate total area
function defineTrapezoids(n) {
    const trapezoidDatasets = [];
    const dx = (b - a) / n; // Width of each trapezoid
    let totalArea = 0;      // Total area under curve

    for (let i = 0; i < n; i++) {
        // Right endpoint Riemann Sum 
        const xLeft = a + i * dx;   // Increment xLeft by dx for each loop iteration to find the next value
        const xRight = xLeft + dx;  // Calculate the trapezoid's right endpoint

        const yLeft = f(xLeft);         // Calculate y-value for left endpoing
        const yRight = f(xRight);       // Calculate y-value for right endpoing
        const base = xRight - xLeft
        
        const area = 0.5 * base * (yLeft + yRight)
        totalArea = totalArea + area;   // Keep a running sum of the total area

        trapezoidDatasets.push({
            label: i === 0 ? 'Trapezoids' : '', // Assign the label "Trapezoid" to the first item and hide for all others
            data: [
                { x: xLeft, y: 0 },         // Lower left corner 
                { x: xLeft, y: yLeft },     // Upper left corner    
                { x: xRight, y: yRight },   // Upper right corner
                { x: xRight, y: 0 },        // Lower right corner
            ],
            backgroundColor: 'rgba(208, 142, 97, 0.4)', //'rgba(54, 162, 235, 0.3)',
            borderColor: 'rgba(210, 193, 182, 1)', //'rgba(54, 162, 235, 1)',
            borderWidth: 2,
            fill: 'origin',                 // Fill down to y = 0
            showLine: true,
            pointRadius: 3,
            pointBackgroundColor: 'rgba(54, 162, 235, 1)',
            tension: 0 
        });
    } // Close for loop
    return {trapezoidDatasets, totalArea};    
}

// Store the curve dataset in a variable so that it can be called each time the chart is updated
const curveDataset = {
    label: 'f(x) = x²',
            data: curvePoints,
            showLine: true,
            borderColor: 'rgb(251, 132, 5)',
            borderWidth: 3,
            pointRadius: 0, // Hides the data point markers
            fill: false,    // Don't fill the area 
            tension: 0.1    // Slightly round corners at each data point to  avoid shart corne
};

// Create the chart
const { trapezoidDatasets, totalArea } = defineTrapezoids(10);    // Unpack and assign default annotation values
                                                            //    when the page is loaded

const ctx = document.getElementById('trapezoids').getContext('2d');
const trapezoids = new Chart(ctx, {
    type: 'scatter',
    data: {
        datasets: [curveDataset, ...trapezoidDatasets]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            x: {
                type: 'linear',
                position: 'bottom',
                grid:{
                    color: 'rgba(215, 204, 198, 0.2)'
                },
                min: a,     // Start of interval
                max: b,      // End of interval
                ticks: {
                    color: '#D2C1B6'
                }
            },
            y: {
                grid:{
                    color: 'rgba(215, 204, 198, 0.2)'
                },
                min: 0,
                max: f(b) + 2,
                ticks: {
                    color: '#D2C1B6'
                }
            }
        },
        plugins: {
            legend: {
                labels: {
                    color: '#D2C1B6', // <-- Changes the "f(x) = x²" text color
                    filter: (item) => item.text !== ''
                }
            }
        }
    }
});

// Read slider input, display slider value and display area calculation
const slider = document.getElementById('rectSlider');
const output = document.getElementById('rectValue');
const AreaApproximation = document.getElementById('totalAreaTrapezoids');

// Display default slider and area calculation values when the page loads (before slider is moved) 
output.innerHTML = slider.value;
AreaApproximation.innerHTML = `Area Approximation: ${totalArea.toFixed(3)}`;


slider.addEventListener('input', function () {
    const n = parseInt(this.value);
    output.innerHTML = n;

    // Unpack the trapezoid datasets and totalArea values defined based on the slider value (n)
    const {trapezoidDatasets, totalArea} = defineTrapezoids(n);  // Unpack trapezoid data sets and total area

    // Display the area approximation to 3 decimals
    AreaApproximation.innerHTML = `Area Approximation: ${totalArea.toFixed(3)}`; 

    trapezoids.data.datasets = [curveDataset, ...trapezoidDatasets]
    trapezoids.update('none')
});
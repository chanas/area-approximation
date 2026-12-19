// Midpoint Rectangle Approximation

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

// Define rectangles and calculate total area
function defineRectangles(n) {
    const annotations = {}; // Annotations for Chart.js plugin that will draw rectangles
    const dx = (b - a) / n; // Width of reach rectangle
    const midpoint = (a + b) / 2    // Determine midpoint of graph for location of rectangle's area label
    let totalArea = 0;      // Total area under curve

    for (let i = 0; i < n; i++) {
        // Midpoint Riemann Sum 
        const xLeft = a + i * dx;               // Increment xLeft by dx for each loop iteration to find the next value
        const xRight = xLeft + dx;              // Calculate the rectangle's right endpoint 
        const xMidpoint = (xLeft + xRight) / 2  // Calculate the midpoint of the rectangle's base
        const yVal = f(xMidpoint);              // Calculate y-value for midpoint
         //console.log(`Midpoint y-value: ${yVal}`);
        const area = dx * yVal;                 // Calculate area of rectangle  (Area = Base x Height)
        totalArea = totalArea + area;   // Keep a running sum of the total area

        const xCenter = (xLeft + xRight) / 2;    // Determine center of rectangle base side
        const isLeftHalf = xCenter < midpoint;   // Is the selected rectangle on the left or right side of graph
        const xOffset = isLeftHalf ? 50 : -50    // Move the label to the left or right to make it easily readable

        // Create an annotation object for each rectangle and add it to the annotations object.
        // The annotations object will be returned once all individual rectangle annotations are 
        //      created so that Chart.js can display them.
        annotations[`rect${i}`] = {
            type: 'box',
            xMin: xLeft,
            xMax: xRight,
            yMin: 0,
            yMax: yVal,
            backgroundColor: 'rgba(208, 142, 97, 0.4)', //'rgba(54, 162, 235, 0.3)',
            borderColor: 'rgba(210, 193, 182, 1)', //'rgba(54, 162, 235, 1)',
            borderWidth: 1,
            label:{
                display: true,                  // Labels are always shown (originally transparent)
                                                //   the color will be switched to black on hover
                content: `Area: ${area.toFixed(2)}`,       // Display area of rectangle
                position: {
                    x: 'center',
                    y: 'start'
                },
                yAdjust: -40,                   // Push above the box's top edge (negative values = up)
                xAdjust: xOffset,               // Offset the label left or right depending on location on chart
                color: 'transparent',
                font: {
                    size: 16,
                    weight: 'bold'

                }
            },
            enter({ chart }) {
                const box = chart.options.plugins.annotation.annotations[`rect${i}`];
                box.backgroundColor = 'rgba(208, 142, 97, 0.7)';
                box.label.color = '#D2C1B6'; // Reveal text
                chart.update('none');
            },
            leave({ chart }) {
                const box = chart.options.plugins.annotation.annotations[`rect${i}`];
                box.backgroundColor = 'rgba(208, 142, 97, 0.4)';
                box.label.color = 'transparent'; // Hide text again
                chart.update('none');
            }
        };
    }
    return {annotations, totalArea};    
}

// Create the chart
const { annotations, totalArea } = defineRectangles(10);    // Unpack and assign default annotation values
                                                            //    when the page is loaded

const ctx = document.getElementById('midpointRectangles').getContext('2d');
const midpointRectangles = new Chart(ctx, {
    type: 'line',
    data: {
        datasets: [{
            label: 'f(x) = x²',
            data: curvePoints,
            borderColor: 'rgb(251, 132, 5)',
            borderWidth: 3,
            pointRadius: 0, // Hides the data point markers
            fill: false,    // Don't fill the area 
            tension: 0.1    // Slightly round corners at each data point to  avoid shart corners
        },
        {   label:  'Midpoint Rectangles',
            backgroundColor: 'rgba(208, 142, 97, 0.4)', //'rgba(54, 162, 235, 0.3)',
            borderColor: 'rgba(210, 193, 182, 1)', //'rgba(54, 162, 235, 1)',
            borderWidth: 2,
        }]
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
            // Inject rectangles from defineRectangles() to be displayed 
            annotation: {
                annotations: annotations
            },
            legend: {
                labels: {
                    color: '#D2C1B6' // <-- Changes the "f(x) = x²" text color
                }
            }
        }
    }
});

// Read slider input, display slider value and display area calculation
const slider = document.getElementById('rectSlider');
const output = document.getElementById('rectValue');
const AreaApproximation = document.getElementById('totalAreaMRAM');

// Display default slider and area calculation values when the page loads (before slider is moved) 
output.innerHTML = slider.value;
AreaApproximation.innerHTML = `Area Approximation: ${totalArea.toFixed(3)}`;


slider.addEventListener('input', function () {
    const n = parseInt(this.value);
    output.innerHTML = n;

    // Unpack the annotations and totalArea values defined based on the slider value (n)
    const {annotations, totalArea} = defineRectangles(n);  // Unpack annotations and total area

    // Display the area approximation to 3 decimals
    AreaApproximation.innerHTML = `Area Approximation: ${totalArea.toFixed(3)}`; 

    // Update the rectangle annotations as the slider is moved
    midpointRectangles.options.plugins.annotation.annotations = annotations;
    midpointRectangles.update('none'); // 'none' instructs chart.js to update the chart with out any 
                                           //   transition animations (it's a smoother effect)
});
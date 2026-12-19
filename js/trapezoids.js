// Right Rectangle Approximation

// Define the function that will be used to bound the area with the x-axis.
//const f = (x) => x * x; // f(x) = x^2
const f = (x) => 0.5* (x * x * x) - 1.5*(x*x) + 6; // f(x) = 0.5x^3 - 1.5x^2 + 6

const a = 0;            // Interval start
const b = 4;            // Interval end
const midpoint = (a + b) / 2;       // Calculate the chart's midpoint to determine how to offset the label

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
            area: area,                     // Pass the trapezoid's area label for the tooltip label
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
            tension: 0,
            hoverBackgroundColor: 'rgba(208, 142, 97, 0.7)' // Apply styling when overing over the trapzoid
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

// Trapezoid hover plugin
const trapezoidHoverPlugin = {
    id: 'trapezoidHover',
    afterDatasetsDraw(chart) {
        const hoveredIndex = chart.$hoveredTrapezoid;
        if (hoveredIndex == null) return;

        const dataset = chart.data.datasets[hoveredIndex];
        if (!dataset || dataset.area == null) return;

        const { ctx, scales: { x, y } } = chart;
        // Offset the label based on the trapezoids location compared to the graph's midpoint
        const xLeft = dataset.data[0].x;  // point 0
        const xRight = dataset.data[3].x; // point 3
        const topY = Math.max(dataset.data[1].y, dataset.data[2].y);

        const xCenter = (xLeft + xRight) / 2;    // Determine center of rectangle base side
        const isLeftHalf = xCenter < midpoint;   // Is the selected rectangle on the left or right side of graph
        const xOffset = isLeftHalf ? 40 : -40   // Move the label to the left or right to make it easily readable

        const labelX = x.getPixelForValue((xLeft + xRight) / 2) + xOffset;
        const labelY = y.getPixelForValue(topY) - 10; // Shift the label above the top edge for easy viewing

        ctx.save();
        ctx.font = 'bold 16px sans-serif';
        ctx.fillStyle = '#D2C1B6';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(`Area: ${dataset.area.toFixed(2)}`, labelX, labelY);
        ctx.restore();
    }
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
    plugins: [trapezoidHoverPlugin],    // Import the trapezoid hover plugin
    options: {
        responsive: true,
        maintainAspectRatio: false,
        onHover: (event, activeElements, chart) => {
            // Find which trapezoid's x-range and y-range contain the mouse cursor
            const mouseX = chart.scales.x.getValueForPixel(event.x);
            const mouseY = chart.scales.y.getValueForPixel(event.y);

            let newHovered = null;
            for (let i = 1; i < chart.data.datasets.length; i++) {
                const d = chart.data.datasets[i].data;
                const xLeft = d[0].x;
                const xRight = d[3].x;
                const yLeft = d[1].y;
                const yRight = d[2].y;

                if (mouseX >= xLeft && mouseX <= xRight && mouseY >= 0) {
                    // Interpolate the top slanted edge at mouseX
                    const t = (mouseX - xLeft) / (xRight - xLeft);
                    const topY = yLeft + t * (yRight - yLeft);
                    if (mouseY <= topY) {
                        newHovered = i;
                        break;
                    }
                }
            }

            // Only re-render when the hovered trapezoid actually changes
            if (chart.$hoveredTrapezoid !== newHovered) {
                chart.$hoveredTrapezoid = newHovered;
                chart.data.datasets.forEach((dataset, index) => {
                    if (index === 0) return;
                    dataset.backgroundColor = index === newHovered
                        ? 'rgba(208, 142, 97, 0.7)'
                        : 'rgba(208, 142, 97, 0.4)';
                });
                chart.update('none');
            }
        },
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
                    color: '#D2C1B6', // f(x) = x² text color
                    filter: (item) => item.text !== ''
                }
            },
            tooltip: {
                enabled: false // Disable tooptips so Chart.js doesn't display ordered pairs for graph points (default = on)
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
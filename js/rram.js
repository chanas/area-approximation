// --- 1. Mathematical Setup ---
        const f = (x) => x * x; // The function f(x) = x^2
        const a = 0;           // Start of interval
        const b = 4;           // End of interval

        // Generate smooth curve data points for f(x)
        const curvePoints = [];
        for (let x = a; x <= b; x += 0.1) {
            curvePoints.push({ x: x, y: f(x) });
        }

        // --- 2. Generate Rectangle Annotations ---
        function generateRectangles(n) {
            const annotations = {};
            const dx = (b - a) / n; // Width of each rectangle

            for (let i = 0; i < n; i++) {
                // Left Riemann Sum evaluation point
                const xLeft = a + i * dx;
                const xRight = xLeft + dx;
                const yVal = f(xRight); 

                // Add a unique box annotation for each rectangle
                annotations[`rect${i}`] = {
                    type: 'box',
                    xMin: xLeft,
                    xMax: xRight,
                    yMin: 0,
                    yMax: yVal,
                    backgroundColor: 'rgba(54, 162, 235, 0.3)',
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 1
                };
            }
            return annotations;
        }

        // --- 3. Initialize Chart.js ---
        const ctx = document.getElementById('rightEndpointRectangles').getContext('2d');
        const rightEndpointRectangles = new Chart(ctx, {
            type: 'line',
            data: {
                datasets: [{
                    label: 'f(x) = x²',
                    data: curvePoints,
                    borderColor: 'rgba(255, 99, 132, 1)',
                    borderWidth: 3,
                    pointRadius: 0, // Keeps the curve smooth without dots
                    fill: false,
                    tension: 0.1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        type: 'linear',
                        position: 'bottom',
                        min: a,
                        max: b
                    },
                    y: {
                        min: 0,
                        max: f(b) + 2
                    }
                },
                plugins: {
                    // Inject initial rectangles into the annotation plugin
                    annotation: {
                        annotations: generateRectangles(10)
                    }
                }
            }
        });

        // --- 4. Handle Slider Input ---
        const slider = document.getElementById('rectSlider');
        const output = document.getElementById('rectValue');

        slider.oninput = function() {
            const n = parseInt(this.value);
            output.innerHTML = n;

            // Dynamically swap out the annotations object and update chart
            rightEndpointRectangles.options.plugins.annotation.annotations = generateRectangles(n);
            rightEndpointRectangles.update('none'); // Use 'none' mode for butter-smooth rendering
        };







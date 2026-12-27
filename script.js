
// ========================================
// NETFLIX ANALYTICS DASHBOARD
// DATA PROCESSING & VISUALIZATION
// ========================================

// Load dataset CSV
Papa.parse("data/netflix_titles.csv", {
    download: true,
    header: true,
    skipEmptyLines: true,

    complete: function(results) {
        const data = results.data;

        console.log("Dataset berhasil dimuat:", data.length);

        // Membersihkan data
        const netflixData = data.filter(item =>
            item.show_id &&
            item.type &&
            item.title
        );

        // =================================
        // 1. STATISTIK DASHBOARD
        // =================================

        const totalContent = netflixData.length;

        const movies = netflixData.filter(item =>
            item.type.trim() === "Movie"
        );

        const tvShows = netflixData.filter(item =>
            item.type.trim() === "TV Show"
        );

        // Menghitung genre unik
        const genres = new Set();

        netflixData.forEach(item => {
            if (item.listed_in) {
                item.listed_in.split(",").forEach(genre => {
                    genres.add(genre.trim());
                });
            }
        });

        document.getElementById("totalContent").textContent =
            totalContent.toLocaleString("en-US");

        document.getElementById("totalMovies").textContent =
            movies.length.toLocaleString("en-US");

        document.getElementById("totalTV").textContent =
            tvShows.length.toLocaleString("en-US");

        document.getElementById("totalGenres").textContent =
            genres.size.toLocaleString("en-US");


        // =================================
        // 2. BAR CHART
        // JUMLAH KONTEN BERDASARKAN TAHUN
        // =================================

        const yearCount = {};

        netflixData.forEach(item => {
            const year = Number(item.release_year);

            if (year >= 1900 && year <= 2024) {
                yearCount[year] = (yearCount[year] || 0) + 1;
            }
        });

        const sortedYears = Object.keys(yearCount)
            .map(Number)
            .sort((a, b) => a - b);

        new Chart(document.getElementById("barChart"), {
            type: "bar",

            data: {
                labels: sortedYears,

                datasets: [{
                    label: "Jumlah Konten",
                    data: sortedYears.map(year => yearCount[year]),
                    backgroundColor: "#E50914",
                    borderRadius: 5,
                    hoverBackgroundColor: "#FF4040"
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        labels: {
                            color: "#ffffff"
                        }
                    }
                },

                scales: {
                    x: {
                        ticks: {
                            color: "#aaaaaa",
                            maxTicksLimit: 12
                        },
                        grid: {
                            display: false
                        }
                    },

                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: "#aaaaaa"
                        },
                        grid: {
                            color: "#333333"
                        }
                    }
                }
            }
        });


        // =================================
        // 3. LINE CHART
        // TREN PENAMBAHAN KONTEN
        // =================================

        const monthCount = {};

        netflixData.forEach(item => {
            if (item.date_added) {

                const date = new Date(item.date_added.trim());

                if (!isNaN(date.getTime())) {

                    const key =
                        date.getFullYear() + "-" +
                        String(date.getMonth() + 1).padStart(2, "0");

                    monthCount[key] = (monthCount[key] || 0) + 1;
                }
            }
        });

        const sortedMonths = Object.keys(monthCount).sort();

        new Chart(document.getElementById("lineChart"), {
            type: "line",

            data: {
                labels: sortedMonths,

                datasets: [{
                    label: "Konten Ditambahkan",
                    data: sortedMonths.map(month => monthCount[month]),
                    borderColor: "#E50914",
                    backgroundColor: "rgba(229, 9, 20, 0.15)",
                    fill: true,
                    tension: 0.4,
                    pointRadius: 3,
                    pointBackgroundColor: "#ffffff"
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        labels: {
                            color: "#ffffff"
                        }
                    }
                },

                scales: {
                    x: {
                        ticks: {
                            color: "#aaaaaa",
                            maxTicksLimit: 10
                        },
                        grid: {
                            display: false
                        }
                    },

                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: "#aaaaaa"
                        },
                        grid: {
                            color: "#333333"
                        }
                    }
                }
            }
        });


        
        // =================================
        // 4. PIE CHART
        // MOVIE VS TV SHOW WITH PERCENTAGE
        // =================================

        new Chart(document.getElementById("pieChart"), {
            type: "pie",

            plugins: [ChartDataLabels],

            data: {
                labels: ["Movie", "TV Show"],

                datasets: [{
                    data: [
                        movies.length,
                        tvShows.length
                    ],

                    backgroundColor: [
                        "#E50914",
                        "#4169E1"
                    ],

                    borderColor: "#1f1f1f",
                    borderWidth: 3
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        position: "bottom",

                        labels: {
                            color: "#ffffff",
                            padding: 20
                        }
                    },

                    datalabels: {
                        color: "#ffffff",
                        font: {
                            weight: "bold",
                            size: 15
                        },

                        formatter: function(value, context) {
                            const dataset = context.chart.data.datasets[0];

                            const total = dataset.data.reduce(
                                (sum, number) => sum + number, 0
                            );

                            const percentage = (value / total) * 100;

                            return percentage.toFixed(1) + "%";
                        }
                    }
                }
            }
        });
    },

    error: function(error) {
        console.error("Gagal membaca CSV:", error);
        alert("Dataset gagal dimuat. Periksa lokasi file CSV.");
    }
});

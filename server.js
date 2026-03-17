const http = require("http");

let items = []; // in-memory storage

// 🔹 Validation function
function validateStudent(student) {
    const { name, email, course, year } = student;

    if (!name || !email || !course || year === undefined) {
        return "All fields are required";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return "Invalid email format";
    }

    if (year < 1 || year > 4) {
        return "Year must be between 1 and 4";
    }

    return null;
}

// 🔹 Create server
const server = http.createServer((req, res) => {

    res.setHeader("Content-Type", "application/json");

    // ===================== GET ALL =====================
    if (req.method === "GET" && req.url === "/students") {

        res.writeHead(200);
        return res.end(JSON.stringify({
            success: true,
            data: items
        }));
    }

    // ===================== GET BY ID =====================
    else if (req.method === "GET" && req.url.startsWith("/students/")) {

        const id = req.url.split("/")[2];

        const student = items.find(i => i.id == id);

        if (student) {
            res.writeHead(200);
            return res.end(JSON.stringify({
                success: true,
                data: student
            }));
        } else {
            res.writeHead(404);
            return res.end(JSON.stringify({
                success: false,
                message: "Student not found"
            }));
        }
    }

    // ===================== POST =====================
    else if (req.method === "POST" && req.url === "/students") {

        let body = "";

        req.on("data", chunk => {
            body += chunk.toString();
        });

        req.on("end", () => {
            try {
                const student = JSON.parse(body);

                const error = validateStudent(student);
                if (error) {
                    res.writeHead(400);
                    return res.end(JSON.stringify({
                        success: false,
                        message: error
                    }));
                }

                student.id = Date.now().toString();
                items.push(student);

                res.writeHead(201);
                return res.end(JSON.stringify({
                    success: true,
                    data: student
                }));

            } catch {
                res.writeHead(400);
                return res.end(JSON.stringify({
                    success: false,
                    message: "Invalid JSON"
                }));
            }
        });
    }

    // ===================== PUT =====================
    else if (req.method === "PUT" && req.url.startsWith("/students/")) {

        const id = req.url.split("/")[2];

        let body = "";

        req.on("data", chunk => {
            body += chunk.toString();
        });

        req.on("end", () => {
            try {
                const updatedData = JSON.parse(body);

                const error = validateStudent(updatedData);
                if (error) {
                    res.writeHead(400);
                    return res.end(JSON.stringify({
                        success: false,
                        message: error
                    }));
                }

                const index = items.findIndex(i => i.id == id);

                if (index !== -1) {
                    items[index] = { id, ...updatedData };

                    res.writeHead(200);
                    return res.end(JSON.stringify({
                        success: true,
                        data: items[index]
                    }));
                } else {
                    res.writeHead(404);
                    return res.end(JSON.stringify({
                        success: false,
                        message: "Student not found"
                    }));
                }

            } catch {
                res.writeHead(400);
                return res.end(JSON.stringify({
                    success: false,
                    message: "Invalid JSON"
                }));
            }
        });
    }


    else if (req.method === "DELETE" && req.url.startsWith("/students/")) {

        const id = req.url.split("/")[2];

        const index = items.findIndex(i => i.id == id);

        if (index !== -1) {
            const deleted = items.splice(index, 1);

            res.writeHead(200);
            return res.end(JSON.stringify({
                success: true,
                data: deleted[0]
            }));
        } else {
            res.writeHead(404);
            return res.end(JSON.stringify({
                success: false,
                message: "Student not found"
            }));
        }
    }

    
    else {
        res.writeHead(404);
        return res.end(JSON.stringify({
            success: false,
            message: "Route not found"
        }));
    }
});

// 🔹 Start server
server.listen(3001, () => {
    console.log("Server running on http://localhost:3001");
});

const API = "https://clipboard-api.7zkmjsh8gj.workers.dev";

// CREATE: Create a new board
async function create() {

    let code = document.getElementById("code").value.trim();

    if (code == "") {
        alert("Please enter a board code!");
        return;
    }

    try {

        let response = await fetch(API + "/boards", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                code: code
            })
        });

        let data = await response.json();

        if (response.status == 409) {
            alert("This board code already exists!");
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Could not create board");
        }

        window.location.href = "clipboard.html?code=" + encodeURIComponent(code);

    } catch (error) {
        alert("Could not create board!");
        console.error(error);
    }

}


// CONNECT: Connect to an existing board
async function connect() {

    let code = document.getElementById("code").value.trim();

    if (code == "") {
        alert("Please enter a board code!");
        return;
    }

    try {

        let response = await fetch(
            API + "/boards?code=" + encodeURIComponent(code)
        );

        let data = await response.json();

        if (!data.exists) {
            alert("Board not found!");
            return;
        }

        window.location.href = "clipboard.html?code=" + encodeURIComponent(code);

    } catch (error) {
        alert("Could not connect to board!");
        console.error(error);
    }

}


// Read board code from URL
let params = new URLSearchParams(window.location.search);
let code = params.get("code");


// Display board title
if (code != null && document.getElementById("boardTitle") != null) {
    document.getElementById("boardTitle").textContent = "Board: " + code;
}


// Add a clip
async function addClip() {

    let text = document.getElementById("text").value;

    if (text.trim() == "") {
        alert("Please enter some text!");
        return;
    }

    try {

        let response = await fetch(API + "/clips", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                code: code,
                content: text
            })
        });

        if (!response.ok) {
            throw new Error("Could not save clip");
        }

        document.getElementById("text").value = "";

        await showClips();

    } catch (error) {
        alert("Something went wrong while saving the clip!");
        console.error(error);
    }

}


// Load and display clips
async function showClips() {

    let container = document.getElementById("clips");

    if (container == null || code == null) {
        return;
    }

    try {

        let response = await fetch(
            API + "/clips?code=" + encodeURIComponent(code)
        );

        if (!response.ok) {
            throw new Error("Could not load clips");
        }

        let clips = await response.json();

        container.innerHTML = "";

        clips.forEach(function (clip) {

            let p = document.createElement("p");
            p.textContent = clip.content;
            container.appendChild(p);

            // Copy button
            let copyButton = document.createElement("button");
            copyButton.textContent = "Copy";

            copyButton.onclick = async function () {

                try {
                    await navigator.clipboard.writeText(clip.content);
                } catch (error) {
                    alert("Could not copy clip!");
                    console.error(error);
                }

            };

            container.appendChild(copyButton);

            // Delete button
            let deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";

            deleteButton.onclick = async function () {

                try {

                    let response = await fetch(
                        API + "/clips?id=" + clip.id + "&code=" + encodeURIComponent(code),
                        {
                            method: "DELETE"
                        }
                    );

                    if (!response.ok) {
                        throw new Error("Could not delete clip");
                    }

                    await showClips();

                } catch (error) {
                    alert("Could not delete clip!");
                    console.error(error);
                }

            };

            container.appendChild(deleteButton);

        });

    } catch (error) {
        console.error(error);
        container.textContent = "Could not load clips.";
    }

}


// Load clips when clipboard page opens
if (document.getElementById("clips") != null) {
    showClips();
}

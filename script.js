
function connect() {

    let code = document.getElementById("code").value;

    if (code == "") {
        alert("Please enter a board code!");
        return;
    }

    window.location.href = "clipboard.html?code=" + code;

}


function create() {

    let code = document.getElementById("code").value;

    if (code == "") {
        alert("Please enter a board code!");
        return;
    }

    window.location.href = "clipboard.html?code=" + code;

}


let params = new URLSearchParams(window.location.search);

let code = params.get("code");

if (code != null) {
    document.getElementById("boardTitle").innerHTML = "Board: " + code;
}


let clips = JSON.parse(localStorage.getItem("clips-" + code)) || [];


function addClip() {

    let text = document.getElementById("text").value;

    if (text == "") {
        alert("Please enter some text!");
        return;
    }

    clips.push(text);

    localStorage.setItem("clips-" + code, JSON.stringify(clips));

    document.getElementById("text").value = "";

    showClips();

}


function showClips() {

    let container = document.getElementById("clips");

    container.innerHTML = "";

    clips.forEach(function (clip, index) {

        let p = document.createElement("p");
        p.innerHTML = clip;
        container.appendChild(p);

        let button = document.createElement("button");
        button.innerHTML = "Copy";
        button.onclick = function () {
            navigator.clipboard.writeText(clip);
        };
        container.appendChild(button);

        let deleteButton = document.createElement("button");
        deleteButton.innerHTML = "Delete";
        deleteButton.onclick = function () {
            clips.splice(index, 1);
            localStorage.setItem("clips-" + code, JSON.stringify(clips));
            showClips();
        };
        container.appendChild(deleteButton);

    });

}


if (document.getElementById("clips") != null) {
    showClips();
}

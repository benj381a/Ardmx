var mousePos, selectedElement;
var configurationOpen = false, interfacelistOpen = false;
var openTable = null;

function AddConnection(){
    document.getElementById("connections").innerHTML += `
<tr>
    <td><div class="interface-container" ondblclick="OpenEditor(this);" oncontextmenu="return OpenContext(this)"></div></td>
    <td><div class="configuration-container" ondblclick="OpenEditor(this);" oncontextmenu="return OpenContext(this)"></div></td>
    <td><div class="interface-container" ondblclick="OpenEditor(this);" oncontextmenu="return OpenContext(this)"></div></td>
</tr>
    `;
}

function AddConfiguration(){
    PlaceElement(
        document.getElementById("configurations"),
        "configuration-row",
        true
    );
}

function OpenEditor(selectedElement){
    if (selectedElement.classList.contains("configuration-container")){
        configurationOpen = true;
        LoadConfiguration("UUID")
            .then( _ => {
                document.getElementById("editor").classList.remove("hidden");
                document.getElementById("editor").classList.add("shown");
            });
    }
    if (selectedElement.classList.contains("interface-container")){
        interfacelistOpen = true;
        LoadIO("UUID")
            .then( _ => {
                document.getElementById("interfacelist").classList.remove("hidden");
                document.getElementById("interfacelist").classList.add("shown");
            });
    }
}

function OpenContext(_selectedElement){
    selectedElement = _selectedElement;
    var contextmenu = document.getElementById("contextmenu");
    contextmenu.style.left = `${mousePos.x}px`;
    contextmenu.style.top = `${mousePos.y}px`;
    contextmenu.style.display = "block";

    return false; // dont open browser context menu
}

function RemoveElement(){
    console.warn(`maybe i should remove ${selectedElement}`);
}

function RemoveRow(){
    selectedElement.closest("tr").outerHTML = "";
}


document.onclick = (evnt)=>{
    selectedElement = null;
    document.getElementById("contextmenu").style.display = "none";
    if (configurationOpen){
        if (!document.getElementById("editor").matches(":hover")) {
                document.getElementById("editor").classList.remove("shown");
                document.getElementById("editor").classList.add("hidden");
        }
    }
    if (openTable){
        RemoveSelectedRow(openTable);
    }
};

document.onmousemove = (evnt)=>{
    mousePos = {
        x: event.pageX,
        y: event.pageY
    };
};

function ChangeConfigurationGUI(el){
    var classes = el.classList;
    if(classes.contains("selector")){
        var modEl = el.parentNode;
        
        if (classes.contains("configuration-type!select")){
            modEl = modEl.parentNode.getElementsByClassName("configuration-other")[0];
        }

        modEl.childNodes.forEach((opt) => {
            if (opt instanceof HTMLElement){
                if (opt.classList.contains("optional")){
                    opt.classList.remove("shown");
                    opt.classList.add("hidden");
                }
            }
        });

        var optEls = [];
        if (classes.contains("configuration-type!select")){
            switch (el.value){
                case "Passthrough":
                    optEls.push("configuration-other-passthrough")
                    break;
                case "Eval":
                    optEls.push("configuration-other-eval")
                    break;
                case "Threshold":
                    optEls.push("configuration-other-threshold")
                    break;
                case "AdvancedThreshold":
                    optEls.push("configuration-other-advanced_threshold")
                    break;
            }
        }
        else if (classes.contains("configuration-type!address")){
            switch (el.value) {
                case "sACN":
                        optEls.push("configuration-sacn")
                        break;
                    case "ArtNet":
                        optEls.push("configuration-artnet")
                        break;
                    case "MIDI":
                        optEls.push("configuration-midi")
                    break;
                default:
                    console.warn("Unknown value:");
                    console.log(el);
                    break;
            } 
        }
        else if (classes.contains("configuration-midi-type")){
            switch (el.value) {
                case "NoteOff":
                    optEls.push("configuration-midi-channel")
                    optEls.push("configuration-midi-note_number")
                    break;
                case "NoteOn":
                    optEls.push("configuration-midi-channel")
                    optEls.push("configuration-midi-note_number")
                    break;
                case "PolyphonicPressure":
                    optEls.push("configuration-midi-channel")
                    optEls.push("configuration-midi-note_number")
                    break;
                case "ControlChange":
                    optEls.push("configuration-midi-channel")
                    optEls.push("configuration-midi-controller_number")
                    break;
                case "ProgramChange":
                    optEls.push("configuration-midi-channel")
                    break;
                case "ChannelPressure":
                    optEls.push("configuration-midi-channel")
                    break;
                case "PitchBend":
                    optEls.push("configuration-midi-channel")
                    break;
                case "System":
                    optEls.push("configuration-midi-system")
                    break;
                default:
                    console.warn("Unknown value:");
                    console.log(el);
                    break;
            }
        }
        else if (classes.contains("configuration-midi-system-type")){
            switch (el.value) {
                case "RealTime":
                    optEls.push("configuration-midi-system-realtime")
                    break;
                case "Common":
                    optEls.push("configuration-midi-system-common")
                    break;
                case "SysEx": 
                    // Left empty intentionally
                    break;
                default:
                    console.warn("Unknown value:");
                    console.log(el);
                    break;
            }
        }


        optEls.forEach((optEl)=>{
                modEl.querySelector("." + optEl).classList.remove("hidden");
                modEl.querySelector("." + optEl).classList.add("shown");
        });
    }
}

function ChangeInterfaceTab(element){
    Array.from(document.getElementById("interfacelist").getElementsByClassName("optional")).forEach((el) => {
        if (el.classList.contains("shown")){
            el.classList.remove("shown");
            el.classList.add("hidden");
        }
    });

    document.getElementById("interfacetab-" + element.id).classList.remove("hidden");
    document.getElementById("interfacetab-" + element.id).classList.add("shown");
}

function RemoveSelectedRow(table){
    Array.from(
        table.getElementsByTagName("tr")
    ).forEach((el) => {
        el.classList.remove("selected");
    }); 
}

function SelectRow(row){
    if (openTable == null){
        console.error("Tried to select row but openTable is null");
        return;
    }
    else if (openTable != row.parentElement){
        console.error("Tried to select row not in openTable");
        return;
    }

    RemoveSelectedRow(row.parentElement);
    row.classList.add("selected");
}
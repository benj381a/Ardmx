var mousePos, selectedElement, connCount = 0;
var configurationOpen = false, interfacelistOpen = false;
var openTable = null;
var IOintf = null;
const dataPath = "save.json"


function GenerateUUID() {
  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c =>
    (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16)
  );
}

function AddConnection(
    inUuid, confUuid, outUuid,
    inText = "", confText = "", outText = ""
){
    document.getElementById("connectionsbody").innerHTML += `
<tr data-num ="${connCount}">
    <td data-uuid="${inUuid}"><div class="interface-container" ondblclick="OpenEditor(this,'${inUuid}');" oncontextmenu="return OpenContext(this)">${inText}</div></td>
    <td data-uuid="${confUuid}"><div class="configuration-container" ondblclick="OpenEditor(this,'${confUuid}');" oncontextmenu="return OpenContext(this)">${confText}</div></td>
    <td data-uuid="${outUuid}"><div class="interface-container" ondblclick="OpenEditor(this,'${outUuid}');" oncontextmenu="return OpenContext(this)">${outText}</div></td>
</tr>
    `;
    connCount++;
}
async function CreateConnection(){
    let data = await GetData();
    let interfaces = data["Interfaces"];
    let intf = Object.keys(interfaces)[0]

    let confUuid = GenerateUUID();

    AddConnection(
        intf,
        confUuid,
        intf,
    );

    LoadConfiguration(confUuid);

    Save().then(()=>{
        LoadConnections();
    });
}

function AddConfiguration(){
    PlaceElement(
        document.getElementById("configurations"),
        "configuration-row",
        true
    );
}

function OpenEditor(selectedElement, uuid){
    if (selectedElement.classList.contains("configuration-container")){
        configurationOpen = true;
        LoadConfiguration(uuid)
            .then( _ => {
                document.getElementById("editor").classList.remove("hidden");
                document.getElementById("editor").classList.add("shown");
            });
    }
    if (selectedElement.classList.contains("interface-container")){
        interfacelistOpen = true;
        IOintf = selectedElement.parentElement;
        LoadIO(uuid)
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
        let editor = document.getElementById("editor");
        if (!editor.matches(":hover")) {
                editor.classList.remove("shown");
                editor.classList.add("hidden");
                Save().then(()=>{
                    LoadConnections();
                });
        }
    }

    if (interfacelistOpen){
        interfacelist = document.getElementById("interfacelist")
        if (!interfacelist.matches(":hover")){
            interfacelist.classList.remove("shown");
            interfacelist.classList.add("hidden");
            Save().then(()=>{
                LoadConnections();
            });
        }
        
        if (openTable){
            if (!(
                openTable.matches(":hover") ||
                interfacelist.getElementsByClassName("new")[0].matches(":hover")
            )){
                RemoveSelectedRow(openTable);
            }
        }
    }

};

document.onmousemove = (evnt)=>{
    mousePos = {
        x: event.pageX,
        y: event.pageY
    };
};

function UpdateOpenTableValues(el){
    let uuid = el.closest("table").getAttribute("data-uuid");
    let row = openTable.querySelector("[data-uuid='"+uuid+"']");
    
    if (el.classList.contains("name")){
        row.children[0].innerText = el.value;
    }
    else if (
        el.classList.contains("octet-0") ||
        el.classList.contains("octet-1") ||
        el.classList.contains("octet-2") ||
        el.classList.contains("octet-3") ||
        el.classList.contains("cidr")
    ){
        let td = el.parentElement;

        let octet0 = td.getElementsByClassName("octet-0")[0].value;
        let octet1 = td.getElementsByClassName("octet-1")[0].value;
        let octet2 = td.getElementsByClassName("octet-2")[0].value;
        let octet3 = td.getElementsByClassName("octet-3")[0].value;
        let cidr = td.getElementsByClassName("cidr")[0].value;

        let ip = `${octet0}.${octet1}.${octet2}.${octet3}/${cidr}`

        row.children[1].innerText = ip;
    }
}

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

async function SelectRow(row){
    if (openTable == null){
        console.error("Tried to select row but openTable is null");
        return;
    }
    else if (openTable != row.parentElement){
        console.error("Tried to select row not in openTable");
        return;
    }

    RemoveSelectedRow(openTable);
    row.classList.add("selected");

    let tab = openTable.parentElement.parentElement;
    if (tab.id == "interfacetab-IP"){
        let neew = tab.getElementsByClassName("new")[0];

        let name = row.children[0];
        let ip = row.children[1];
        
        SetIpName(neew, name.innerText);
        SetIpAddress(neew, ip.innerText);

        let uuid = row.getAttribute("data-uuid");

        neew.setAttribute("data-uuid",uuid);

        await IOintf.setAttribute("data-uuid",uuid);
        await Save();
        await LoadConnections();
        console.log(IOintf)
        //GetInterfaceBrief()
        console.log(neew);


        //IOintf.parentElement.setAttribute("data-uuid",uuid);
        //IOintf.setAttribute("ondblclick","OpenEditor(this,'"+uuid+"');");
    }
}

function AddIpInterface(){
    let name = "New IP Interface";
    let ip = "169.254.34.234/16";
    let uuid = GenerateUUID();

    RemoveSelectedRow(openTable);
    openTable.innerHTML += `<tr data-uuid="${uuid}" class="selected" onclick="SelectRow(this);"><td>${name}</td><td>${ip}</td></tr>`;
    
    let tab = openTable.parentElement.parentElement;
    let neew = tab.getElementsByClassName("new")[0];

    SetIpName(neew, name);
    SetIpAddress(neew, ip);
    neew.setAttribute("data-uuid",uuid);
}

function AddInterface(type){
    switch (type) {
        case "IP":
            AddIpInterface();
            break;
    
        default:
            console.warn("Type (" + type + ") is not implemted in 'AddInterface'");
            break;
    }
}
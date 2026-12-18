async function GetData(){
    let file = await fetch(dataPath, { cache: 'no-store' });
    let content = await file.text();
    console.log(content);
    return JSON.parse(content);
}

function CleanParameter(parameter){
    return parameter[0].substring(1, parameter[0].length - 1);
}

function LoadSelect(parentElement, selectClass, value){
    let select = parentElement.getElementsByClassName(selectClass)[0];
    select.value = value;
    select.dispatchEvent(new Event("input", { bubbles: true }));
}

//#region Configuration

//#region Address

//#region MIDI

function LoadMIDI_Channel(addressElement, address){
    let channel = CleanParameter(address.match(/\(.*\)/));
    addressElement.getElementsByClassName("configuration-midi-channel-input")[0].value = channel;
}
function LoadMIDI_NoteNumber(addressElement, address){
    let notenumber = CleanParameter(address.match(/{.*}/));
    addressElement.getElementsByClassName("configuration-midi-note_number-input")[0].value = notenumber;
}
function LoadMIDI_ControllerNumber(addressElement, address){
    let controllernumber = CleanParameter(address.match(/{.*}/));
    addressElement.getElementsByClassName("configuration-midi-controller_number-input")[0].value = controllernumber;
}

//#region System
function LoadMIDI_System_SystemRealTimeType(addressElement, address){
    let systemrealtimetype = CleanParameter(address.match(/{.*}/));
    LoadSelect(addressElement, "configuration-midi-system-realtime-type", systemrealtimetype);
}
function LoadMIDI_System_SystemCommonType(addressElement, address){
    let systemcommontype = CleanParameter(address.match(/{.*}/));
    LoadSelect(addressElement, "configuration-midi-system-common-type", systemcommontype);
}
function LoadMIDI_System(addressElement, address){
    let systemtype = CleanParameter(address.match(/\(.*\)/));
    LoadSelect(addressElement, "configuration-midi-system-type", systemtype);

    switch (systemtype) {
        case "RealTime":
            LoadMIDI_System_SystemRealTimeType(addressElement, address);
            break;
        case "Common":
            LoadMIDI_System_SystemCommonType(addressElement, address);
            break;
        case "SysEx":
            // Left empty intentionally
            break;
        default:
            console.warn("LoadMIDI_System system type not recognized: ", systemtype)
            break;
    }
}
//#endregion System

function LoadMIDI(addressElement, address){
    let type = CleanParameter(address.match(/\[.*\]/));
    LoadSelect(addressElement ,"configuration-midi-type", type);

    switch (type) {
        case "NoteOff":
            LoadMIDI_Channel(addressElement, address);
            LoadMIDI_NoteNumber(addressElement, address);
            break;
        case "NoteOn":
            LoadMIDI_Channel(addressElement, address);
            LoadMIDI_NoteNumber(addressElement, address);
            break;
        case "PolyphonicPressure":
            LoadMIDI_Channel(addressElement, address);
            LoadMIDI_NoteNumber(addressElement, address);
            break;
        case "ControlChange":
            LoadMIDI_Channel(addressElement, address);
            LoadMIDI_ControllerNumber(addressElement, address);
            break;
        case "ProgramChange":
            LoadMIDI_Channel(addressElement, address);
            break;
        case "ChannelPressure":
            LoadMIDI_Channel(addressElement, address);
            break;
        case "PitchBend":
            LoadMIDI_Channel(addressElement, address);
            break;
        case "System":
            LoadMIDI_System(addressElement, address);
            break;
        default:
            console.warn("LoadMIDI type not recognized: ", type)
            break;
    }
}

//#endregion MIDI
//#region sACN
function LoadSACN(addressElement, address){
    let universe = CleanParameter(address.match(/\[.*\]/));
    let dmxAddress = CleanParameter(address.match(/\(.*\)/));
    let usesPriority = CleanParameter(address.match(/<.*>/));

    addressElement.getElementsByClassName("configuration-sacn-universe")[0].value = universe;
    addressElement.getElementsByClassName("configuration-sacn-address")[0].value = dmxAddress;
    addressElement.getElementsByClassName("configuration-sacn-usespriority")[0].checked  = (usesPriority == "1");

    if (usesPriority == "1"){
        let priority = CleanParameter(address.match(/{.*}/));
        addressElement.getElementsByClassName("configuration-sacn-priority")[0].value = priority;
    }
}
//#endregion sACN

function LoadAddress(addressElement, address){
    let addresstype = CleanParameter(address.match(/-.*\+/));
    LoadSelect(addressElement, "configuration-type!address", addresstype);

    switch (addresstype) {
        case "MIDI":
            LoadMIDI(addressElement, address);
            break;
        case "sACN":
            LoadSACN(addressElement, address);
            break;

        default:
            console.warn("Address type could not be loaded: ", addresstype);
            break;
    }
}
//#endregion Address

//#region Type

function LoadCommand(ui, command){
    let elCommand = ui.getElementsByClassName("command")[0];
    elCommand.value = command;
}

function LoadThreshold(ui, threshold){
    let elThreshold = ui.getElementsByClassName("threshold")[0];
    elThreshold.value = threshold;
}

function LoadComparison(ui, comparison){
    let elComparison = ui.getElementsByClassName("comparison")[0];
    elComparison.value = comparison;
}

function LoadOutVal(ui, outVal){
    let elOutval = ui.getElementsByClassName("outval")[0];
    elOutval.value = outVal;
}

//#endregion Type

async function LoadConfiguration(uuid){
    let data = await GetData();
    let conf = data["Configurations"][uuid];

    if (!conf){
        conf = [];
    }

    let ui = document.getElementById("configurations");
    ui.setAttribute("data-uuid", uuid)
    ui.innerHTML = "";

    for (let i = 0; i < conf.length; i++) {
        const itm = conf[i];
        let el = PlaceElement(ui, "configuration-row", true);
        LoadSelect(el, "configuration-type!select", itm["Type"]);

        let inAddr = el.getElementsByClassName("configuration-inaddress")[0];
        let outAddr = el.getElementsByClassName("configuration-outaddress")[0];
        LoadAddress(inAddr, itm["InAddr"]);
        LoadAddress(outAddr, itm["OutAddr"]);

        let elPassthrough = el.getElementsByClassName("configuration-other-passthrough")[0];
        let elEval = el.getElementsByClassName("configuration-other-eval")[0];
        let elThreshold = el.getElementsByClassName("configuration-other-threshold")[0];
        let elAdvancedThreshold = el.getElementsByClassName("configuration-other-advanced_threshold")[0];

        switch (itm["Type"]) {
            case "Passthrough":
                //left empty intentinally
                break;
            case "Eval":
                LoadCommand(elEval, itm["Command"]);
                break;

            case "Threshold":
                LoadThreshold(elThreshold, itm["Threshold"]);
                LoadOutVal(elThreshold, itm["OutVal"]);
                break;

            case "AdvancedThreshold":
                LoadComparison(elAdvancedThreshold, itm["Comparison"]);   
                LoadOutVal(elAdvancedThreshold, itm["OutVal"]);
                break;
        
            default:
                console.warn("Configuration type not known ["+itm["Type"]+"]");
                break;
        }
    }

}

//#endregion Configuration
//#region IO

function SetIOTab(tab){
    let navtab = document.getElementById(tab);
    navtab.click();
}

//#region IP

function LoadExistingIPs(ui, data){
    let intfs = data["Interfaces"];

    let body = ui.getElementsByTagName("tbody")[0];

    body.innerHTML = "";

    for (const [uuid, values] of Object.entries(intfs)){
        if (values["Type"] != "IP"){
            continue;
        }
        body.innerHTML += `<tr data-uuid="${uuid}" onclick="SelectRow(this);"><td>${values["Name"]}</td><td>${values["Id"]}</td></tr>`;
    }
}

function SelectExistingIP(ui, uuid){
    let body = ui.getElementsByTagName("tbody")[0];
    let existing = body.querySelector("[data-uuid='"+uuid+"']");
    
    if (existing){
        existing.classList.add("selected");
    }
}
function SetIpName(ui, name){
    let field = ui.getElementsByClassName("name")[0];
    field.value = name;
}
function SetIpAddress(ui, ip){
    let parts = ip.split('/');
    let octets = parts[0].split('.');
    let cidr = parts[1];

    ui.getElementsByClassName("octet-0")[0].value = parseInt(octets[0]);
    ui.getElementsByClassName("octet-1")[0].value = parseInt(octets[1]);
    ui.getElementsByClassName("octet-2")[0].value = parseInt(octets[2]);
    ui.getElementsByClassName("octet-3")[0].value = parseInt(octets[3]);
    ui.getElementsByClassName("cidr")[0].value = parseInt(cidr);
}

function LoadIP(ui, intf, uuid, data){
    let name = intf["Name"];
    let ip = intf["Id"];

    let existing =  ui.getElementsByClassName("existing")[0];
    
    LoadExistingIPs(existing, data);
    SelectExistingIP(existing, uuid);

    openTable = existing.getElementsByTagName("tbody")[0];

    let neew = ui.getElementsByClassName("new")[0];
    SetIpName(neew, name);
    SetIpAddress(neew, ip);
    neew.setAttribute("data-uuid", uuid);
}
//#endregion IP
//#region USB
function LoadUSB(ui, intf, uuid){
    let name = intf["Name"];
    let port = intf["Id"];
}
//#endregion USB
async function LoadIO(uuid) {
    let data = await GetData();
    let intf = data["Interfaces"][uuid];

    if (!intf){
        intf = {
            "Type": "IP",
            "Name": "none",
            "Id": "169.254.54.34/16",
            "Other": ""
        }
    }

    SetIOTab(intf["Type"]);
    
    switch (intf["Type"]) {
        case "IP":
            LoadIP(document.getElementById("interfacetab-IP"), intf, uuid, data);
            break;
        case "USB":
            LoadUSB(document.getElementById("interfacetab-USB"), intf, uuid);
            break;

        default:
            console.error("IO type: "+intf["Type"]+" - not supported")
            break;
    }
}
//#endregion

//#region Connection
function GetInterfaceBrief(intf){
    return ''+
`
[${intf["Type"]}]<br>
${intf["Name"]}<br>
(${intf["Id"]})
`;
}
function GetConfigurationBrief(conf){
    let confBrief = "";

    let bold = false;

    conf.forEach(itm => {
        let inType = CleanParameter(itm["InAddr"].match(/-.*\+/));
        let outType = CleanParameter(itm["OutAddr"].match(/-.*\+/));
        confBrief += `
${bold ? "<b>" : ""}${itm["Type"][0]}${inType[0]}${outType[0]}${bold ? "</b>" : ""}
`;

        bold = !bold;
    });

    return confBrief;
}

async function LoadConnections() {
    let data = await GetData();
    let conns = data["Connections"];
    let intfs = data["Interfaces"];
    let confs = data["Configurations"]

    document.getElementById("connectionsbody").innerHTML = "";

    conns.forEach(conn => {
        AddConnection(
            conn["From"],conn["Conf"],conn["To"],

            GetInterfaceBrief(intfs[conn["From"]]),
            GetConfigurationBrief(confs[conn["Conf"]]),
            GetInterfaceBrief(intfs[conn["To"]]),
        );
    });
}






LoadConnections();
LoadIO("localhost");
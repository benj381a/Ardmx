const dataPath = "exampleSave.json"

async function GetData(){
    let file = await fetch(dataPath);
    let content = await file.text();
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

async function LoadConfiguration(uuid){
    let data = await GetData()
    let conf = data["Configurations"][uuid];
    let ui = document.getElementById("configurations");
    ui.innerHTML = "";
    for (let i = 0; i < conf.length; i++) {
        const itm = conf[i];
        let el = PlaceElement(ui, "configuration-row", true);
        LoadSelect(el, "configuration-type!select", itm["Type"]);

        let inAddr = el.getElementsByClassName("configuration-inaddress")[0];
        let outAddr = el.getElementsByClassName("configuration-outaddress")[0];
        LoadAddress(inAddr, itm["InAddr"]);
        LoadAddress(outAddr, itm["OutAddr"]);
    }

}

//#endregion Configuration


//#region IO
async function LoadIO(uuid) {
    
}
//#endregion
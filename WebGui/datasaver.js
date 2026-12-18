async function SaveData(data) {
    await fetch(dataPath,{
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
}

//#region Connections

function GetConnection_From(connection){
    return connection.children[0].getAttribute("data-uuid");
}

function GetConnection_Conf(connection){
    return connection.children[1].getAttribute("data-uuid");
}

function GetConnection_To(connection){
    return connection.children[2].getAttribute("data-uuid");
}

function GetConnections(){
    let conns_obj = document.getElementById("connectionsbody").children;
    let conns_json = [];

    Array.from(conns_obj).forEach(conn => {
        conns_json.push({
            "From": GetConnection_From(conn),
            "Conf": GetConnection_Conf(conn),
            "To": GetConnection_To(conn),
        });
    });

    return conns_json;
}

//#endregion Connections

//#region Interfaces
//#region IP

function GetIpInterface_Uuid(interface){
    return interface.getAttribute("data-uuid");
}

function GetIpInterface_Name(interface){
    return interface.children[0].innerText;
}

function GetIpInterface_Id(interface){
    return interface.children[1].innerText;
}

function GetIpInterfaces(){
    let tab = document.getElementById("interfacetab-IP");
    let table = tab.getElementsByClassName("existing")[0];
    let body = table.getElementsByTagName("tbody")[0];
    let intfs_obj = body.children;
    let intfs_json = {};

    Array.from(intfs_obj).forEach(intf => {
        intfs_json[GetIpInterface_Uuid(intf)] = {
            "Type": "IP",
            "Name": GetIpInterface_Name(intf),
            "Id": GetIpInterface_Id(intf),
            "Other": ""
        };
    });

    return intfs_json;
}

//#endregion IP


function GetInterfaces(){
    return GetIpInterfaces();
}

//#endregion Interfaces

//#region Configurations
//#region sACN

function GetConfiguration_sACN_Universe(addr){
    return addr.getElementsByClassName("configuration-sacn-universe")[0].value;
}

function GetConfiguration_sACN_Address(addr){
    return addr.getElementsByClassName("configuration-sacn-address")[0].value;
}
function GetConfiguration_sACN_Priority(addr){
    if (addr.getElementsByClassName("configuration-sacn-usespriority")[0].checked){
        return addr.getElementsByClassName("configuration-sacn-priority")[0].value;
    }
    else{
        return NaN;
    }
}

function GetConfiguration_sACN(addr){
    let universe = GetConfiguration_sACN_Universe(addr);
    let address = GetConfiguration_sACN_Address(addr);
    let priority = GetConfiguration_sACN_Priority(addr);
    return `-sACN+[${universe}](${address})<${isNaN(priority) ? 0 : 1}>${isNaN(priority) ? "" : "{" + priority + "}"}`;
}

//#endregion sACN
//#region MIDI

function GetConfiguration_MIDI_Type(addr){
    return addr.getElementsByClassName("configuration-midi-type")[0].value;
}

function GetConfiguration_MIDI_Channel(addr){
    return addr.getElementsByClassName("configuration-midi-channel-input")[0].value;
}

function GetConfiguration_MIDI_NoteNumber(addr){
    return addr.getElementsByClassName("configuration-midi-note_number-input")[0].value;
}

function GetConfiguration_MIDI_ControllerNumber(addr){
    return addr.getElementsByClassName("configuration-midi-controller_number-input")[0].value;
}

function GetConfiguration_MIDI_System_Type(addr){
    return addr.getElementsByClassName("configuration-midi-system-type")[0].value;
}

function GetConfiguration_MIDI_System_RealtimeType(addr){
    return addr.getElementsByClassName("configuration-midi-system-realtime-type")[0].value;
}

function GetConfiguration_MIDI_System_CommonType(addr){
    return addr.getElementsByClassName("configuration-midi-system-common-type")[0].value;
}

function GetConfiguration_MIDI_System(addr){
    let sysType = GetConfiguration_MIDI_System_Type(addr);
    let rtType = GetConfiguration_MIDI_System_RealtimeType(addr);
    let cType = GetConfiguration_MIDI_System_CommonType(addr);

    switch (sysType) {
        case "RealTime":
            return `(RealTime){${rtType}}`;

         case "Common":
            return `(Common){${cType}}`;

         case "SysEx":
            return `(SysEx)`;
    
        default:
            console.warn("GetConfiguration_MIDI_System: system type not implemented (" + sysType + ")");
            return "";
    }
}

function GetConfiguration_MIDI(addr){
    let type = GetConfiguration_MIDI_Type(addr);
    let channel = GetConfiguration_MIDI_Channel(addr);
    let noteNumber = GetConfiguration_MIDI_NoteNumber(addr);
    let controllerNumber = GetConfiguration_MIDI_ControllerNumber(addr);
    let system = GetConfiguration_MIDI_System(addr);

    switch (type) {
        case "NoteOff":
            return `-MIDI+[NoteOff](${channel}){${noteNumber}}`;

        case "NoteOn":
            return `-MIDI+[NoteOn](${channel}){${noteNumber}}`;

        case "PolyphonicPressure":
            return `-MIDI+[PolyphonicPressure](${channel}){${noteNumber}}`;

        case "ControlChange":
            return `-MIDI+[ControlChange](${channel}){${controllerNumber}}`;

        case "ProgramChange":
            return `-MIDI+[ProgramChange](${channel})`;

        case "ChannelPressure":
            return `-MIDI+[ChannelPressure](${channel})`;

        case "PitchBend":
            return `-MIDI+[PitchBend](${channel})`;

        case "System":
            return `-MIDI+[System]${system}`;

        default:
            console.warn("GetConfiguration_MIDI: type not implemented (" + type + ")");
            return "";
    }
}

//#endregion MIDI

function GetConfigurations_Uuid(configurations){
    return configurations.getAttribute("data-uuid"); 
}

function GetConfiguration_Type(configuration){
    return configuration.getElementsByClassName("configuration-type!select")[0].value;
}

function GetConfiguration_Address(configuration){
    let addr = configuration.getElementsByClassName("configuration-address")[0];
    let type = addr.getElementsByClassName("configuration-type!address")[0].value;
    
    switch (type) {
        case "sACN":
            return GetConfiguration_sACN(addr);
        
        case "MIDI":
            return GetConfiguration_MIDI(addr);
    
        default:
            console.warn("GetConfiguration_Address: type not implemented (" + type + ")");
            return "";
    }
}

function GetConfiguration_Address_In(configuration){
    return GetConfiguration_Address(
        configuration.getElementsByClassName("configuration-inaddress")[0]
    );
}

function GetConfiguration_Address_Out(configuration){
    return GetConfiguration_Address(
        configuration.getElementsByClassName("configuration-outaddress")[0]
    );
}

//#region Type

function GetConfiguration_Command(configuration){
    return configuration.getElementsByClassName("command")[0].value;
}

function GetConfiguration_Threshold(configuration){
    return configuration.getElementsByClassName("threshold")[0].value;
}

function GetConfiguration_Comparison(configuration){
    return configuration.getElementsByClassName("comparison")[0].value;
}

function GetConfiguration_Outval(configuration){
    return configuration.getElementsByClassName("outval")[0].value;
}



function AddTypeFields(configuration, json){
    let type = GetConfiguration_Type(configuration);

    let elPassthrough = configuration.getElementsByClassName("configuration-other-passthrough")[0];
    let elEval = configuration.getElementsByClassName("configuration-other-eval")[0];
    let elThreshold = configuration.getElementsByClassName("configuration-other-threshold")[0];
    let elAdvancedThreshold = configuration.getElementsByClassName("configuration-other-advanced_threshold")[0];

    switch (type) {
            case "Passthrough":
                //left empty intentinally
                break;
            case "Eval":
                json["Command"] =GetConfiguration_Command(elEval);
                break;

            case "Threshold":
                json["Threshold"] = GetConfiguration_Threshold(elThreshold);
                json["OutVal"] = GetConfiguration_Outval(elThreshold);
                break;

            case "AdvancedThreshold":   
                json["Comparison"] = GetConfiguration_Comparison(elAdvancedThreshold);
                json["OutVal"] = GetConfiguration_Outval(elAdvancedThreshold);
                break;
        
            default:
                console.warn("Configuration type not known ["+type+"]");
                break;
        }
}


//#endregion Type



async function GetConfigurations(){
    let confs = document.getElementById("configurations");
    let confs_obj = confs.children;
    let confs_json = [];

    Array.from(confs_obj).forEach(conf => {
        let el_json = {};
        el_json["Type"] = GetConfiguration_Type(conf);
        el_json["InAddr"] = GetConfiguration_Address_In(conf);
        el_json["OutAddr"] = GetConfiguration_Address_Out(conf);
        
        AddTypeFields(conf, el_json);

        confs_json.push(el_json)
    });


    let data = await GetData();

    let ret = data["Configurations"];
    ret[GetConfigurations_Uuid(confs)] = confs_json;
    return ret;
}

//#endregion Configurations



async function Save() {
    SaveData({
        "Connections": GetConnections(),
        "Interfaces": GetInterfaces(),
        "Configurations": await GetConfigurations(),
    });
}
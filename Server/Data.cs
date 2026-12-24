using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using Newtonsoft.Json.Linq;
using Server.Interfaces;

namespace Server;

public class Data
{
    public const string DATAPATH = @"/home/benjamin/Documents/Projects/Ardmx/WebGui/save.json";
    public static JObject GetData()
    {
        using (StreamReader reader = new StreamReader(DATAPATH))
        {
            string json = reader.ReadToEnd();
            return JObject.Parse(json);
        }
    }

    #region Connections
    
    public class Connection
    {
        public string from;
        public string conf;
        public string to;
        
        public  Connection(string from, string conf, string to)
        {
            this.from = from;
            this.conf = conf;
            this.to = to;
        }
    }

    private static Connection _ParseConnection(JToken data)
    {
        return new Connection(
            data?["From"]?.ToString() ?? "",
            data?["Conf"]?.ToString() ?? "",
            data?["To"]?.ToString() ?? ""
        );
    }

    public static Connection GetConnection(int index)
    {
        return _ParseConnection(GetData()?["Connections"]?[index] ?? new JObject());
    }

    public static Connection[] GetConnections()
    {
        JObject? data = GetData();
        List<Connection> conns = new List<Connection>();

        foreach (JToken conn in data?["Connections"] ?? new JObject())
        {
            conns.Add(_ParseConnection(conn));
        }
        
        return conns.ToArray();
    }

    #endregion

    #region Interfaces

    public static Interface GetInterface(string uuid)
    {
        JToken intf = GetData()["Interfaces"]?[uuid] ?? new JObject();
        
        Interface.Type type = Interface.ParseType(intf["Type"]?.ToString() ?? "");

        switch (type)
        {
            case Interface.Type.IP:
                return GetInterface_IP(intf);
            case  Interface.Type.USB:
                return GetInterface_USB(intf);
        }

        return new Interface();
    }

    public static Interface[] GetInterfaces()
    {
        return _GetInterfaces(Interface.Type.None);
    }

    public static Ip[] GetIpInterfaces()
    {
        return (Ip[])_GetInterfaces(Interface.Type.IP);
    }

    private static Interface[] _GetInterfaces(Interface.Type filter)
    {
        JToken intfsJson = GetData()?["Interfaces"] ?? new JObject();
        List<Interface> intfs = new List<Interface>();
        foreach (JToken intfJson in intfsJson)
        {
            Interface.Type type = Interface.ParseType(intfJson["Type"]?.ToString() ?? "");
            
            if (type == filter || type == Interface.Type.None)
            {
                string uuid = intfJson.Path.Split('.').Last();
                intfs.Add(GetInterface(uuid));
            }
        }
        return intfs.ToArray();
    }

    private static Ip GetInterface_IP(JToken intf)
    {
        return new Ip(
            intf["Name"]?.ToString() ?? "",
            intf["Id"]?.ToString() ?? ""
            );
    }

    private static Usb GetInterface_USB(JToken intf)
    {
        return new Usb();
    }

    #endregion
    
    #region Configurations
    
    
    #endregion

}
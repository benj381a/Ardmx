using System.Collections.Generic;
using System.IO;
using Newtonsoft.Json.Linq;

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

    

    #endregion
    
    #region Configurations
    
    
    #endregion

}
namespace Server.Interfaces;

public class Ip
{
    public int ip { get; private set; };
    public int subnet { get; private set; }
    public string name { get; private set; }
    
    public Ip(int ip, int subnet, string name)
    {
        this.ip = ip;
        this.subnet = subnet;
        this.name = name;
    }
}
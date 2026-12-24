namespace Server.Interfaces;

public class Interface
{
    public Type type;
    public string name;
    public string id;
    public string other;
    public enum Type
    {
        IP,
        USB,
    }
}
namespace Server.Interfaces;

public class Interface
{
    public Type type;
    public string name;
    public string id;
    public string other;
    public enum Type
    {
        None,
        IP,
        USB,
    }
    
    public static Type ParseType(string str)
    {
        switch (str)
        {
            case "IP":
                return Type.IP;
            case "USB":
                return Type.USB;
        }
        return Type.None;
    }
}
namespace Server.Protocols;

public class Protocol
{
    public enum Type
    {
        Unknown,
        HTTP,
        sACN,
        ArtNet,
        MIDI,
        ASC,
    }
}
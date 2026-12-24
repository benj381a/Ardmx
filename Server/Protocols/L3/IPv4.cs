using System;
using System.Net;

namespace Server.Protocols.L3;

public class IPv4
{
    // https://en.wikipedia.org/wiki/IPv4#Version
    public static short GetIHL(byte[] packet)
    {
        // IHL = Internet Header Length
        short ihl = (short)(packet[0] & 0x0F);
        short numBytes = (short)(ihl * 4); // 32 bits /  8 bits/byte
        return numBytes;
    }

    public static byte GetDSCP(byte[] packet)
    {
        // DSCP = Differentiated Services Code Point
        return (byte)((packet[1] & 0b1111_1100 ) >>> 2);
    }

    public static byte GetECN(byte[] packet)
    {
        // ECN = Explicit Congestion Notification
        return (byte)(packet[1] & 0b0000_0011);
    }

    public static ushort GetTotalLength(byte[] packet)
    {
        return BitConverter.ToUInt16(packet[2..4]);
    }
    public static ushort GetIdentification(byte[] packet)
    {
        return BitConverter.ToUInt16(packet[4..6]);
    }

    public static Flags GetPacketLength(byte[] packet)
    {
        return (Flags)((packet[6] & 0b1110_0000) >>> 5);
    }
    
    [Flags]
    public enum Flags
    {
        None = 0,
        Reserved = 0b1,
        DF = 0b10, // Don't Fragment
        MF = 0b100, // More Fragments
    }

    public static short GetFragmentOffset(byte[] packet)
    {
        return (short)(((packet[6] & 0b0001_1111) << 8) | packet[7]);
    }

    public static short GetTTL(byte[] packet)
    {
        // TTL = Time to Live
        return (short)packet[8];
    }

    public static IpProtocol GetProtocol(byte[] packet)
    {
        return (IpProtocol)packet[9];
    } 
    public enum IpProtocol
    {
        // https://en.wikipedia.org/wiki/List_of_IP_protocol_numbers
        ICMP = 1,
        IGMP = 2,
        TCP = 6,
        UDP = 17,
    }

    public static uint GetSourceIP(byte[] packet)
    {
        return BitConverter.ToUInt32(packet[12..16]);
    }
    
    public static uint GetDestinationIP(byte[] packet)
    {
        return BitConverter.ToUInt32(packet[16..20]);
    }

    public static bool Validate(byte[] packet)
    {
        
    }
}
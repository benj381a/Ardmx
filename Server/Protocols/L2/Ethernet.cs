using System;
using System.Collections.Generic;
using System.Linq;
using System.IO.Hashing;

namespace Server.Protocols.L2;

public class Ethernet
{
    public static byte[] GetSourceMac(byte[] frame)
    {
        return frame[6..12];
    }
    public static byte[] GetDestinationMac(byte[] frame)
    {
        return frame[0..6];
    }

    public static EtherType GetEtherType(byte[] frame)
    {
        byte[] bytes = frame[12..14];
        ushort val = (ushort)(bytes[0] << 8 | bytes[1]);
        return (EtherType)val;
    }
    
    //https://en.wikipedia.org/wiki/EtherType#Values
    public enum EtherType
    {
        IPv4 = 0x0800,
        ARP = 0x0806,
        IPv6 = 0x86DD,
    }

    public static byte[] GetPayload(byte[] frame)
    {
        return frame[14..^0];
    }

    public static bool Validate(byte[] frame)
    {
        /*
        byte[] crc = frame[^4..^0];
        byte[] calculatedCrc = Crc32.Hash(frame[0..^4]);
        Console.WriteLine($"Crc: {BitConverter.ToString(crc)}, CalculatedCrc: {BitConverter.ToString(calculatedCrc)}");
        */
        return true; //TODO: implemented L2 Validation (FCS - CRC) 
    }
}
using System;
using System.Threading;

namespace Server.Interfaces;

using System.Runtime.InteropServices;

public class Ip
{
    [DllImport("/home/benjamin/Documents/Projects/Ardmx/Server/Interfaces/Drivers/Linux/IP.so", CallingConvention = CallingConvention.Cdecl)]
    private static unsafe extern int tap_open(string dev, uint address, uint subnet, void* pIn, void* pOut);
    
    public uint ip { get; private set; }
    public uint subnet { get; private set; }
    public string name { get; private set; }
    
    public Ip(string name, string cidr)
    {
        string[] cidrParts = cidr.Split('/');
        
        this.ip = IPfDD(cidrParts[0]);
        this.subnet = SNfCIDR(int.Parse(cidrParts[1]));
        this.name = name;
        
        //convert to host-bit first
        uint hbfIp = FlipIpv4Value(this.ip);
        uint hbfSubnet = FlipIpv4Value(this.subnet);

        unsafe
        {
            char* pIn = stackalloc char[1500];
            char* pOut = stackalloc char[1500];
            
            Console.WriteLine(tap_open(name, hbfIp, hbfSubnet, pIn, pOut));

            while (true)
            {
                //Console.WriteLine(*pOut);
                Thread.Sleep(100);
            }
        }
    }

    private uint FlipIpv4Value(uint val) =>
        ((val & 0x00_00_00_FF) << 24) |
        ((val & 0x00_00_FF_00) << 8) |
        ((val & 0x00_FF_00_00) >> 8) |
        ((val & 0xFF_00_00_00) >> 24);

    public static uint IPfDD(string dotted) // IP from (as bit [uint]) from dotted decimal notation (as string)
    {
        string[] octets = dotted.Split('.');
        uint ip = 0;
        for (int i = 0; i < 4; i++)
        {
            ip |= uint.Parse(octets[i]) << 8 * (3 - i);
        }

        return ip;
    }

    public static uint SNfCIDR(int cidr) // Subnet mask from cidr number (x in ***.***.***.**/x)
    {
        uint SN = 0;
        for (int i = 31; 31 - cidr < i; i--)
        {
            SN |= (uint)1 << i;
        }
        return SN;
    }

    public int Sum(int a, int b)
    {
        return a+b;
    }
}
using System;

namespace Server.Interfaces;

using System.Runtime.InteropServices;

public class Ip
{
    [DllImport("/home/benjamin/Documents/Projects/Ardmx/Server/Interfaces/Drivers/Linux/IP.so", CallingConvention = CallingConvention.Cdecl)]
    private static extern int tap_open(string dev, int address, int subnet);
    
    public int ip { get; private set; }
    public int subnet { get; private set; }
    public string name { get; private set; }
    
    public Ip(string name, int ip, int subnet)
    {
        this.ip = ip;
        this.subnet = subnet;
        this.name = name;

        Console.WriteLine(tap_open(name, ip, subnet));
    }

    public int Sum(int a, int b)
    {
        return a+b;
    }
}
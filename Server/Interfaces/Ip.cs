using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;

namespace Server.Interfaces;

using System.Runtime.InteropServices;


public class Ip : Interface
{
    [DllImport("/home/benjamin/Documents/Projects/Ardmx/Server/Interfaces/Drivers/Linux/IP.so", CallingConvention = CallingConvention.Cdecl)]
    private static unsafe extern int tap_open(string dev, uint address, uint subnet, void* pIn, int* pLin, void* pOut, int* pLOut);
    
    
    public event EventHandler<byte[]> RecivedIPPacket;
    public uint ip { get; private set; }
    public uint subnet { get; private set; }

    private unsafe char* pIn;
    private unsafe int* pLin;
    
    private unsafe char* pOut;
    private unsafe int* pLOut;
    
    
    public Ip(string name, string cidr)
    {
        string[] cidrParts = cidr.Split('/');
        
        this.ip = IPfDD(cidrParts[0]);
        this.subnet = SNfCIDR(int.Parse(cidrParts[1]));
        
        this.type = Type.IP;
        this.name = name;
        this.id = cidr;
        
        unsafe
        {
            char* pIn = stackalloc char[1500];
            char*  pOut = stackalloc char[1500];
            
            this.pIn = &pIn[0];
            this.pOut = &pOut[0];
            
            int lIn;
            int lOut;
            
            this.pLin = &lIn;
            this.pLOut = &lOut;
        }
        new Thread(OpenTap).Start();
        new Thread(Listen).Start();
    }

    private unsafe void OpenTap()
    {
        //convert to host-bit first
        uint hbfIp = FlipIpv4Value(this.ip);
        uint hbfSubnet = FlipIpv4Value(this.subnet);
        tap_open(this.name, hbfIp, hbfSubnet, this.pIn, this.pLin, this.pOut, this.pLOut);
    }

    private unsafe void Listen()
    {
        while (true)
        {
            if (*pLin != 0)
            {
                int lenght = (*pLin) / 2;
                byte[] data = new byte[lenght*2];
                for (int i = 0; i < lenght; i++)
                {
                    ushort readBytes = (ushort)(*(pIn+i));
                    data[2*i] = (byte) (readBytes & 0x00FF);
                    data[2*i + 1] = (byte)((readBytes & 0xFF00) >> 8);
                    *(pIn + i) = (char) 0x00;
                }
                RecivedIPPacket?.Invoke(this, data);
                *pLin = 0x00;
            }
            Thread.Sleep(100);
        }   
    }
    public unsafe void SendPacket(byte[] data){
        if (data.Length % 2 == 1)
        {
            Array.Resize(ref data, data.Length + 1);
        }

        for (int i = 0; i < data.Length/2; i++)
        {
            (*(pOut + i)) = (char)(data[2 * i] | (data[2 * i + 1] << 8));
        }
        
        *pLOut = data.Length;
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
    
}
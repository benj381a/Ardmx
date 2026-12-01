using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Threading;

namespace HelloWorld
{
    internal class Program
    {
        static void Main(string[] args)
        {
            try
            {
                Console.WriteLine("Hello Beautiful World");

                while (true)
                {
                    Console.ReadLine();
                }
            }
            catch (Exception e)
            {
                Console.WriteLine($"ERROR: {e.Message}");
                Console.Read();
            }            
        }

    }

    public static class MyExtensions
    {
        extension(IPAddress address)
        {
            public IPAddress ApplyMask(IPAddress mask)
            {
                byte[] newBytes = new byte[4];
                byte[] addressBytes = address.GetAddressBytes();
                byte[] maskBytes = mask.GetAddressBytes();

                for (int i = 0; i < newBytes.Length; i++)
                {
                    newBytes[i] = (byte)(addressBytes[i] & maskBytes[i]);
                }
                return new IPAddress(newBytes);
            }

            public bool Equals(IPAddress other)
            {
                byte[] addressBytes = address.GetAddressBytes();
                byte[] otherBytes = other.GetAddressBytes();
                bool equals = true;
                for (int i = 0; i < addressBytes.Length; i++)
                {
                    equals = equals && (addressBytes[i] == otherBytes[i]);
                }
                return equals;
            }
        }
    }
}

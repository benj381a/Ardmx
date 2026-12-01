using System.Collections.Generic;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;

namespace Ardmx.IP
{
    public static class Ip
    {
        public static byte[] GetLocalIpAddress()
        {
            IPAddress LOCALHOST = new IPAddress(new byte[] { 127, 0, 0, 0 });
            IPAddress APIPA = new IPAddress(new byte[] { 169, 254, 0, 0 });
            List<IPAddress> nicList = new List<IPAddress>(); ;
            while (nicList.Count == 0)
            {
                nicList = new List<IPAddress>();
                NetworkInterface[] nics = NetworkInterface.GetAllNetworkInterfaces();
                foreach (NetworkInterface nic in nics)
                {
                    UnicastIPAddressInformationCollection addresses = nic.GetIPProperties().UnicastAddresses;

                    foreach (UnicastIPAddressInformation address in addresses)
                    {
                        if (address.Address.AddressFamily == AddressFamily.InterNetwork)
                        {
                            IPAddress netid = ApplyMask(address.Address, address.IPv4Mask);
                            if (!Equals(netid, LOCALHOST) && !Equals(netid, APIPA))
                            {
                                nicList.Add(address.Address);
                            }
                        }
                    }
                }
            }
            return nicList[0].GetAddressBytes();
        }

        public static IPAddress ApplyMask(IPAddress address, IPAddress mask)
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

        public static bool Equals(IPAddress address, IPAddress other)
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
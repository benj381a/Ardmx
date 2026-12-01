using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Runtime.CompilerServices;
using System.Text;
using System.Threading;
using Ardmx.IP;

namespace Ardmx.Art_Net
{
    public static class ArtNet
    {
        public static event EventHandler<RecivedDmxEventArgs> RecivedDmx;
        private static UdpClient client;
        private static IPEndPoint remote;
        public static void Begin()
        {
            Console.WriteLine($"{Ip.GetLocalIpAddress()[0]}.{Ip.GetLocalIpAddress()[1]}.{Ip.GetLocalIpAddress()[2]}.{Ip.GetLocalIpAddress()[3]}");
            new Thread(() => {
                try
                {
                    Console.WriteLine("Start udp thread");
                    client = new UdpClient(6454); // Art-Net port
                    while (true)
                    {
                        remote = null;
                        byte[] packet = client.Receive(ref remote);
                        Console.WriteLine("Recived packet");
                        if (ValidateArtNet(packet))
                        {
                            Console.WriteLine("Validated header");
                            RecivedArtNet(packet);
                        }
                        else
                        {
                            Console.WriteLine("Wrong Format");
                        }

                    }
                }
                catch (Exception e)
                {
                    Console.WriteLine($"ERROR in udp thread: {e.Message}");
                }
                
            }).Start();

        }
        private static bool ValidateArtNet(byte[] packet)
        {
            if (packet.Length < 14)
                return false;

            if (Encoding.ASCII.GetString(packet.Take(8).ToArray()) != "Art-Net\0")
                return false;

            return true;
        }
        private static OpCode GetOpCode(byte[] packet) => (OpCode)((packet[9] << 8) | packet[8]);
        private static void SendPollReply()
        {
            Packet responcePacket = new Packet(OpCode.OpPollReply);
            responcePacket.AddData(Ip.GetLocalIpAddress()); // ip address
            responcePacket.AddData(0x3619); // 0x1936 fliped; port 6454
            responcePacket.AddData(0x0101); // firmware version
            responcePacket.AddData(0); // net
            responcePacket.AddData(0); // subnet
            responcePacket.AddData(0x2269); // OEM // TODO: get real OEM
            responcePacket.AddData(0); // UBEA version
            responcePacket.AddData(0); // status
            responcePacket.AddData(0x7953); // ESTA code // TODO: get real ESTA code
            responcePacket.AddData("Ardmx Artnet Int.", 18); // Port Name
            responcePacket.AddData("Ardmx Artnet Interface", 64); // Long Name
            responcePacket.AddData("#0001 [0001] Power On Tests Pass.", 64); // Node 
            responcePacket.AddData(new byte[] { 0, 1 }); // Number of ports
                responcePacket.AddData((byte)0x40); // port 0 (artnet -> dmx)
                responcePacket.AddData((byte)0x00); // port 1
                responcePacket.AddData((byte)0x00); // port 2
                responcePacket.AddData((byte)0x00); // port 3
            responcePacket.AddData(new byte[] { 0, 0, 0, 0 }); // input ports status
            responcePacket.AddData(new byte[] { 0, 0, 0, 0 }); // output ports status
            responcePacket.AddData(new byte[] { 1, 0, 0, 0 }); // input port numbers
            responcePacket.AddData(new byte[] { 0, 0, 0, 0 }); // output port numbers
            responcePacket.AddData(0); // sACN Priority
            responcePacket.AddData(0); // macro
            responcePacket.AddData(0); // remote
            responcePacket.AddData(new byte[] { 0, 0, 0 }); // spare
            responcePacket.AddData(0); //style (artnet to dmx)
            responcePacket.AddData(new byte[] { 0, 0, 0, 0, 0, 0 }); // mac address
            responcePacket.AddData(Ip.GetLocalIpAddress()); // Bind Ip
            responcePacket.AddData((byte)1); // Bind index (root device)
            responcePacket.AddData(0); // status 2 // MAYBE flip 3'd bit
            responcePacket.AddData(new byte[] { 0, 0, 0, 0 }); // output status B
            responcePacket.AddData(0); // status 3
            responcePacket.AddData(new byte[] { 0, 0, 0, 0, 0, 0 }); // Default responder UID
            responcePacket.AddData(new byte[] { 0, 0 }); // user specified data
            responcePacket.AddData(new byte[] { 0, 0 }); // refresh rate
            responcePacket.AddData(new byte[] { 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 }); // filler

            client.Send(responcePacket.GetBytes(), responcePacket.GetLength(), new IPEndPoint(new IPAddress(new byte[] {127,255,255,255}), 6454));
        }
        private static void RecivedArtNet(byte[] packet)
        {
            Console.WriteLine($"Packet of type {GetOpCode(packet)} recived");
            switch (GetOpCode(packet))
            {
                case OpCode.OpPoll:
                    SendPollReply();
                    break;

                case OpCode.OpDmx:
                    Console.WriteLine("Test");
                    break;
                case OpCode.OpPollReply:
                    break; // ignore Poll Reply's (especialy because they can come from self, on localhost)
                default:
                    Console.WriteLine($"Opcode {Enum.GetName(typeof(OpCode), GetOpCode(packet))} (0x{(int)GetOpCode(packet):X4}) - not implemented");
                    break;
            }
        }

        public enum OpCode
        {
            OpPoll = 0x2000,
            OpPollReply = 0x2100,
            OpDiagData = 0x2300,
            OpCommand = 0x2400,
            OpDataRequest = 0x2700,
            OpDataReply = 0x2800,
            OpDmx = 0x5000, OpOutput = 0x5000,
            OpNzs = 0x5100,
            OpSync = 0x5200,
            OpAddress = 0x6000,
            OpInput = 0x7000,
            OpTodRequest = 0x8000,
            OpTodData = 0x8100,
            OpTodControl = 0x8200,
            OpRdm = 0x8300,
            OpRdmSub = 0x8400,
            OpVideoSetup = 0xa010,
            OpVideoPalette = 0xa020,
            OpVideoData = 0xa040,
            OpFirmwareMaster = 0xf200,
            OpFirmwareReply = 0xf300,
            OpFileTnMaster = 0xf400,
            OpFileFnMaster = 0xf500,
            OpFileFnReply = 0xf600,
            OpIpProg = 0xf800,
            OpIpProgReply = 0xf900,
            OpMedia = 0x9000,
            OpMediaPatch = 0x9100,
            OpMediaControl = 0x9200,
            OpMediaContrlReply = 0x9300,
            OpTimeCode = 0x9700,
            OpTimeSync = 0x9800,
            OpTrigger = 0x9900,
            OpDirectory = 0x9a00,
            OpDirectoryReply = 0x9b00,
        }
        public class RecivedDmxEventArgs : EventArgs
        {
            public DmxUniverse dmx { get; }
            public RecivedDmxEventArgs(DmxUniverse dmxUniverse)
            {
                dmx = dmxUniverse;
            }
        }

        public class Packet
        {
            List<byte> data = new List<byte>();

            public Packet(OpCode opCode)
            {
                data.AddRange(Encoding.ASCII.GetBytes("Art-Net\0"));
                data.AddRange(BitConverter.GetBytes((int)opCode).Take(2));
            }

            public void AddData(byte b) => data.Add(b);
            public void AddData(int i) => data.AddRange(i == 0 ? new byte[] { 0x00 } : BitConverter.GetBytes(i).Reverse().Where((b) => b != 0));
            public void AddData(string s, int len) => data.AddRange(Encoding.ASCII.GetBytes(s).Concat(Enumerable.Repeat((byte)0, len)).Take(len));
            public void AddData(byte[] b) => data.AddRange(b);
            public void AddData(List<byte> b) => data.AddRange(b);


            public byte[] GetBytes() => data.ToArray();
            public int GetLength() => data.Count();
        }

    }
    public class DmxUniverse
    {
        public byte[] channels;

        public DmxUniverse()
        {
            channels = new byte[512];
        }

        public byte Get(int channel) => channels[channel];
        public void Set(int channel, byte value) { channels[channel] = value; }
    }
}

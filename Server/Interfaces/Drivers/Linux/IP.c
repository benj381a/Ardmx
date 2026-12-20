#include "stdio.h"
#include "stdlib.h"
#include "unistd.h"

#include "string.h"
#include "fcntl.h"

#include "sys/ioctl.h"

#include "netinet/in.h"

#include "linux/if.h"
#include "linux/if_tun.h"

#include "signal.h"

#define EXPORT __attribute__((visibility("default")))


static int tap_create(char *dev){
    int fd = open("/dev/net/tun", O_RDWR);
    if (fd < 0){
        return -1; //failed to open tun/tap
    }


}


EXPORT int tap_open(char *dev, int address, int subnet){
    printf("%s %i %i", dev, address, subnet);
    #pragma region creation & naming
    int iff_fd = open("/dev/net/tun", O_RDWR);
    if (iff_fd < 0){
        return -1; //failed to open tun/tap
    }

    struct ifreq ifr;
    
    memset(&ifr, 0, sizeof(ifr)); //clear the data at ifr
    ifr.ifr_flags = IFF_TAP | IFF_NO_PI ; //tap device with no packet information

    if (*dev){
        strncpy(ifr.ifr_name, dev, IFNAMSIZ - 1); // set the name
    }

    int e_ioctl_iff = ioctl(iff_fd, TUNSETIFF, (void *)&ifr);
    if (e_ioctl_iff < 0){
        close(iff_fd);
        return -2; //failed to connect to device
    }

    strcpy(dev, ifr.ifr_name);

    #pragma region Set IP & subnet

    int ctl_fd = socket(AF_INET, SOCK_DGRAM, 0);
    ifr.ifr_flags = 0;

    struct sockaddr_in *sin = (struct sockaddr_in *)&ifr.ifr_addr;
    sin->sin_family = AF_INET;
    
    sin->sin_addr.s_addr = address;
    ioctl(ctl_fd, SIOCSIFADDR, &ifr);
    
    sin->sin_addr.s_addr = subnet;
    ioctl(ctl_fd, SIOCSIFNETMASK, &ifr);

    #pragma region Set UP
    ifr.ifr_flags = IFF_UP | IFF_RUNNING;

    int e_ioctl_ctl = ioctl(ctl_fd, SIOCSIFFLAGS, &ifr);
    if (e_ioctl_ctl < 0)
    {
        close(iff_fd);
        close(ctl_fd);
        return -4; //could not set flags
    }

    close(ctl_fd);

    return iff_fd;
}


//make sure to close the connection before quiting
/*void signal_handler(int sig) {
    close(tapfd);
    exit(1);
}*/

EXPORT int sum(int x, int y){
    return x + y;
}

int main(){
    int tapfd;
    unsigned char name[20];
    
    strcpy(name,"test");
    
    tapfd = tap_open(name, 0x0302010A, 0x00FFFFFF);
    if(tapfd < 0){
        // some error occured in tap_open
        printf("could not open ip interface: %s (%d)\n", name, tapfd);
        return 0;
    }
    
    // register signals for proper termination
 /*   signal(SIGHUP,signal_handler);
    signal(SIGTERM,signal_handler);
    signal(SIGKILL,signal_handler);
    signal(SIGSTOP,signal_handler);
    signal(SIGINT,signal_handler);*/
    
    
    unsigned char buff[1500]; //mtu
    
    int i;
    int numbytes = 0;

ReadPacket:
    numbytes = read(tapfd, buff, 1500);

    if (numbytes<=0){ //no packet was found, wait a litle and try again
        usleep(100);
        goto ReadPacket;
    }

    printf("\tTAP Data:");
    for (i = 0; i < numbytes; i++)
    {
        printf("%02x:", buff[i]);
    }
    printf("\n\n");

    goto ReadPacket;

    close(tapfd);
	return 0;
}
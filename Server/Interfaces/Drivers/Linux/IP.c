#include "stdio.h"
#include "stdlib.h"
#include "unistd.h"

#include "string.h"
#include "fcntl.h"

#include "sys/ioctl.h"

#include "netinet/in.h"

#include "linux/if.h"
#include "linux/if_tun.h"

#include "pthread.h"

#define EXPORT __attribute__((visibility("default")))



    EXPORT int tap_open(char *dev, int address, int subnet, void* pIn, void* pOut){
    printf("tap_open\n%p",pOut);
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
        return -2; //failed to connect to device - posible cause = not root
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

    #pragma region Read/Write
    int i;
    int numbytes = 0;


RWPacket:
/*
    if (pIn[0]!=0){
            int i = 0;
            while (pIn[i]!=0){i++;}
            
            write(iff_fd, pIn, i+1);
    }*/
    numbytes = read(iff_fd, pOut, 1500);
    printf("%s",pOut);

    if (numbytes<=0){ //no packet was found, wait a litle and try again
        usleep(100);
        goto RWPacket;
    }

    goto RWPacket;

    return iff_fd;
}

void* tap_open_thread_handler(void* out){
    unsigned char name[20];
    char* in = malloc(1500);
    
    strcpy(name,"test");
    tap_open(name, 0x0302010A, 0x00FFFFFF,in,out);
    return NULL;
}


int main(){
    char* in = malloc(1500);
    char* out = malloc(1500);

    strcpy(out, "");
    pthread_t tapRWthread;
    pthread_create(&tapRWthread, NULL, tap_open_thread_handler, out) ;

   hang:
   if (out[0]==0){
       usleep(100);
   }
   else{
        int i = 0;
        while (out[i]!=0)
        {
            printf("%02x",out[i]);
            i++;
        }
        printf("\n");
        strcpy(out,"");
   }
   goto hang;
	return 0;
}